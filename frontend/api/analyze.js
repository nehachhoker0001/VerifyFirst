import { randomUUID } from 'node:crypto'
import { fallbackAnalyze } from '../src/fallbackAnalyzer.js'

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'rebrand.ly']
const SUSPICIOUS_TLDS = ['xyz', 'top', 'tk', 'ml', 'ga', 'cf', 'click', 'buzz']
const BRANDS = ['paypal', 'bank', 'microsoft', 'google', 'apple', 'amazon', 'netflix']
const VALID_MODES = new Set(['url', 'email', 'whatsapp', 'job', 'otp'])

function jsonResponse(body, status = 200, headers = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  })
}

async function withTimeout(operation, milliseconds) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), milliseconds)
  try {
    return await operation(controller.signal)
  } catch {
    return null
  } finally {
    clearTimeout(timeoutId)
  }
}

function parseUrl(value, defaultProtocol = 'https://') {
  const clean = value.trim()
  return new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(clean) ? clean : `${defaultProtocol}${clean}`)
}

function registeredDomain(host) {
  const parts = host.split('.')
  return parts.length >= 2 ? parts.slice(-2).join('.') : host
}

async function inspectDomain(domain) {
  const domainAgeDays = await withTimeout(async (signal) => {
    const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      signal,
      headers: {
        Accept: 'application/rdap+json, application/json',
        'User-Agent': 'VerifyFirst URL verification',
      },
    })
    if (response.status !== 200) return null
    const data = await response.json()
    const events = Array.isArray(data?.events) ? data.events : []

    let ageDays = null
    for (const event of events) {
      if (event.eventAction === 'registration' || event.eventAction === 'registered') {
        if (typeof event.eventDate === 'string') {
          const registeredAt = Date.parse(event.eventDate)
          if (Number.isFinite(registeredAt)) {
            ageDays = Math.max(0, Math.floor((Date.now() - registeredAt) / 86400000))
          }
        }
        break
      }
    }
    return ageDays
  }, 8000)

  return { domainAgeDays }
}

async function inspectWebsite(value) {
  let target
  try {
    target = parseUrl(value)
    if (target.protocol !== 'http:' && target.protocol !== 'https:') {
      return { pageText: '' }
    }
  } catch {
    return { pageText: '' }
  }

  const pageText = await withTimeout(async (signal) => {
    const response = await fetch(target, { signal, redirect: 'follow' })
    if (response.status >= 400) return ''
    if (!(response.headers.get('content-type') || '').toLowerCase().includes('text/html')) {
      return ''
    }

    const html = (await response.text()).slice(0, 300000)
    const pageText = html
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 12000)
    return { pageText }
  }, 8000)

  return { pageText: pageText?.pageText || '' }
}

function addFlag(flags, text) {
  if (!flags.includes(text)) flags.push(text)
}

function analyzeUrl(value, destination) {
  const flags = []
  let score = 0
  const structured = { whatWeFound: [], patternAdvisory: [], analysisTier: null }
  const clean = value.trim()
  let parsed
  let host = ''
  try {
    parsed = parseUrl(clean, 'http://')
    host = parsed.hostname.toLowerCase().replace(/\.$/, '')
  } catch {
    parsed = null
  }
  const low = clean.toLowerCase()

  if (clean && !low.startsWith('https://')) {
    addFlag(flags, 'Missing HTTPS or uses insecure/unencrypted transport')
    score += 18
  }
  if (host && SHORTENERS.some((domain) => host === domain || host.endsWith(`.${domain}`))) {
    addFlag(flags, 'Uses URL shortener')
    score += 22
  }
  if (low.startsWith('https://forms.gle') || low.includes('forms.gle/')) {
    addFlag(flags, 'Internship/job link uses Google Forms instead of an official company careers domain')
    score += 24
  }
  if (low.includes('docs.google.com/forms')) {
    addFlag(flags, 'Internship/job link uses Google Forms instead of an official company careers domain')
    score += 24
  }
  if (low.includes('tally.so')) {
    addFlag(flags, 'Internship/job link uses a third-party form builder instead of an official company careers domain')
    score += 22
  }
  const tld = host.includes('.') ? host.split('.').pop() : ''
  if (SUSPICIOUS_TLDS.includes(tld)) {
    addFlag(flags, `Uses suspicious top-level domain .${tld}`)
    score += 18
  }
  const authority = parsed?.href.match(/^[a-z][a-z\d+.-]*:\/\/([^/?#]*)/i)?.[1] || ''
  if (authority.includes('@')) {
    addFlag(flags, 'Contains deceptive @ character in URL authority')
    score += 20
  }
  if (/(?:login|verify|secure|update)[-_]?[a-z]*/i.test(low) &&
      !/^https:\/\/(www\.)?(paypal|microsoft|google|apple|amazon|netflix)\./i.test(low)) {
    addFlag(flags, 'URL contains possible credential or account-verification lure')
    score += 12
  }
  if (BRANDS.some((brand) => new RegExp(`${brand}\\S*\\.(?:com|net|org)`).test(host) && !host.endsWith(`${brand}.com`))) {
    addFlag(flags, 'Possible brand/domain impersonation')
    score += 25
  }
  for (const brand of BRANDS) {
    if (host.includes(brand) && host !== `${brand}.com` && host !== `www.${brand}.com`) {
      addFlag(flags, `Possible ${brand[0].toUpperCase()}${brand.slice(1)} impersonation or typosquatting`)
      score += 18
      break
    }
  }
  if (/(?:amaz0n|micr0soft|goog1e|paypa1|app1e|netf1ix)/i.test(host)) {
    addFlag(flags, 'Possible brand-name typosquatting (look-alike characters)')
    score += 25
  }
  if (/\d{3,}/.test(host)) {
    addFlag(flags, 'Domain contains unusual numeric sequences')
    score += 8
  }

  if (destination.domainAgeDays !== null && destination.domainAgeDays < 90) {
    addFlag(flags, `Domain appears newly registered (${destination.domainAgeDays} days old)`)
    score += 22
  }

  const pageText = destination.pageText.toLowerCase()
  if (pageText) {
    if (!/@[a-z0-9.-]+\.[a-z]{2,}/.test(pageText)) {
      addFlag(flags, 'Landing page text does not provide a verifiable corporate email domain')
      score += 10
    }
    if (!/(linkedin\.com|official website|careers|company website)/.test(pageText)) {
      addFlag(flags, 'Landing page lacks a clear LinkedIn, official website, or careers reference')
      score += 8
    }
    if (/(whatsapp|phone number|mobile number).*(apply|register|join|contact)/.test(pageText)) {
      addFlag(flags, 'Application requests a WhatsApp or phone contact before a verifiable selection process')
      score += 14
    }
    if (!/(experience required|selection process|interview|qualifications|job description|role)/.test(pageText)) {
      addFlag(flags, 'Role description is vague or missing clear selection-process details')
      score += 10
    }
  }

  const genericForm = ['forms.gle', 'docs.google.com/forms', 'tally.so'].some((marker) => low.includes(marker))
  if (genericForm) score += 8
  if (genericForm && pageText && !/(registration fee|processing fee|training fee|deposit|pay)/.test(pageText)) {
    score = Math.min(Math.max(score, 55), 70)
    structured.analysisTier = 'CAUTION / UNVERIFIED FUNNEL'
    structured.whatWeFound = [
      'No upfront fee is visible on the available page text.',
      'The link uses a generic form, shortener, or lacks a verifiable official company careers identity.',
    ]
    if (destination.domainAgeDays !== null && destination.domainAgeDays < 90) {
      structured.whatWeFound.push(`The destination domain appears newly registered (${destination.domainAgeDays} days old).`)
    }
    structured.patternAdvisory = [
      'Unverified internship forms that collect student phone numbers or email addresses can lead to later calls or WhatsApp messages requesting registration, training, or certificate fees.',
      'A genuine internship may be unpaid or paid, but it should not require candidates to pay to apply or obtain an offer.',
    ]
  }

  if (!flags.length) addFlag(flags, 'No strong heuristic red flags detected')
  return {
    riskScore: Math.min(score, 100),
    redFlags: flags,
    recommendations: [
      'Do not enter passwords or payment information unless you independently verify the destination.',
      'Open the official organization website by typing its address or using a trusted bookmark.',
      'Scan the URL with a reputable link scanner and confirm the certificate before proceeding.',
    ],
    ...structured,
  }
}

async function enrich(mode, payload) {
  const apiKey = (process.env.OPENAI_API_KEY || '').trim()
  if (!apiKey) return { aiAssessment: null }

  const prompt = [
    'Analyze this content for fraud/phishing/scam indicators.',
    'Do not claim that a page asks for money unless an explicit payment request is present.',
    'For clean-looking internship or job links, classify structural uncertainty as CAUTION / UNVERIFIED FUNNEL and distinguish factual findings from pattern-based advisory.',
    'Return concise JSON with keys ai_assessment, ai_risk_adjustment (0-20), whatWeFound, and patternAdvisory.',
    `Mode: ${mode}. Content: ${JSON.stringify(payload)}`,
  ].join(' ')

  const aiAssessment = await withTimeout(async (signal) => {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal,
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0,
      }),
    })
    if (!response.ok) return null
    const responseData = await response.json()
    const content = responseData?.choices?.[0]?.message?.content
    return typeof content === 'string' && content.trim() ? content : null
  }, 12000)

  return { aiAssessment }
}

function verdict(score) {
  if (score >= 70) return 'High Risk / Fraud'
  if (score >= 55) return 'CAUTION / UNVERIFIED FUNNEL'
  if (score >= 35) return 'Suspicious'
  return 'Safe'
}

function summary(score) {
  const result = verdict(score)
  if (result === 'CAUTION / UNVERIFIED FUNNEL') {
    return 'No explicit fee is visible on the surface, but the destination lacks verifiable corporate identity or uses an unverified application funnel. Pause and verify independently.'
  }
  if (result === 'High Risk / Fraud') {
    return 'Strong indicators of a scam or fraudulent request were detected. Treat this content as untrusted.'
  }
  if (result === 'Suspicious') {
    return 'This content has multiple warning signs and should be independently verified before any action.'
  }
  return 'No strong scam indicators were found, but heuristics are not definitive; remain cautious.'
}

async function analyze(payload) {
  const mode = payload.mode
  const value = mode === 'url' ? payload.url.trim() : (payload.body || payload.text || '').trim()
  const normalizedPayload = { ...payload, body: payload.body || payload.text || '' }
  const patternAnalysis = mode === 'url'
    ? null
    : fallbackAnalyze(normalizedPayload)

  const destinationPromise = mode === 'url'
    ? Promise.all([
        (async () => {
          let domain
          try {
            domain = registeredDomain(parseUrl(value).hostname.toLowerCase().replace(/\.$/, ''))
          } catch {
            return { domainAgeDays: null }
          }
          return inspectDomain(domain)
        })(),
        inspectWebsite(value),
      ]).then(([domain, website]) => ({
        domainAgeDays: domain.domainAgeDays,
        pageText: website.pageText,
      }))
    : Promise.resolve(null)

  const aiPayload = mode === 'url'
    ? { url: value }
    : { sender: payload.sender || '', subject: payload.subject || '', body: normalizedPayload.body }
  const [destination, ai] = await Promise.all([
    destinationPromise,
    enrich(mode, aiPayload),
  ])

  const analysis = mode === 'url' ? analyzeUrl(value, destination) : patternAnalysis

  return {
    mode,
    analysisReferenceId: randomUUID(),
    riskScore: analysis.riskScore,
    verdict: verdict(analysis.riskScore),
    summary: summary(analysis.riskScore),
    redFlags: analysis.redFlags,
    recommendations: analysis.recommendations,
    aiAssessment: ai.aiAssessment,
    analysisTier: analysis.analysisTier || null,
    whatWeFound: analysis.whatWeFound || [],
    patternAdvisory: analysis.patternAdvisory || [],
    verificationStatus: 'complete',
    verificationChecks: [{ name: 'Scam pattern analysis', status: 'completed' }],
  }
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return jsonResponse({ detail: 'Method not allowed.' }, 405, { Allow: 'POST' })
    }

    const contentType = request.headers.get('content-type') || ''
    if (!contentType.toLowerCase().includes('application/json')) {
      return jsonResponse({ detail: 'Content-Type must be application/json.' }, 415)
    }

    let payload
    try {
      const rawBody = await request.text()
      if (rawBody.length > 1000000) return jsonResponse({ detail: 'Request body is too large.' }, 413)
      payload = JSON.parse(rawBody)
    } catch {
      return jsonResponse({ detail: 'Invalid JSON request body.' }, 400)
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return jsonResponse({ detail: 'Invalid analysis request.' }, 400)
    }
    if (!VALID_MODES.has(payload.mode)) {
      return jsonResponse({ detail: 'Unsupported analysis mode.' }, 422)
    }
    if (payload.mode === 'url' && (typeof payload.url !== 'string' || !payload.url.trim())) {
      return jsonResponse({ detail: 'URL is required.' }, 400)
    }
    for (const key of ['sender', 'subject', 'body', 'text']) {
      if (payload[key] != null && typeof payload[key] !== 'string') {
        return jsonResponse({ detail: `${key} must be text.` }, 422)
      }
    }
    if (payload.mode !== 'url' && !(payload.body || payload.text || '').trim()) {
      return jsonResponse({ detail: 'Message text is required.' }, 400)
    }

    try {
      return jsonResponse(await analyze(payload))
    } catch (error) {
      console.error('Verification analysis failed', { errorName: error?.name || 'Error' })
      return jsonResponse(
        { detail: 'Internal Server Error' },
        500,
      )
    }
  },
}
