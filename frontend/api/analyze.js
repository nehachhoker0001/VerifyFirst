import { randomUUID } from 'node:crypto'
import { fallbackAnalyze } from '../src/fallbackAnalyzer.js'

const FAILURE_MESSAGES = {
  network: 'Unable to connect. Please check your internet connection and try again.',
  unavailable: 'The verification service is temporarily unavailable.',
  timeout: 'The verification request timed out. Please try again.',
  rate_limit: 'Too many requests. Please wait before trying again.',
  invalid_response: "We couldn't process the verification response.",
  general: 'Verification could not be completed at this time.',
}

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

function httpFailureType(status) {
  if (status >= 200 && status < 300) return null
  if (status === 429) return 'rate_limit'
  if (status === 408) return 'timeout'
  if (status === 401 || status === 403 || status >= 500) return 'unavailable'
  return 'invalid_response'
}

function requestFailureType(error) {
  if (error?.name === 'AbortError') return 'timeout'
  if (error instanceof SyntaxError) return 'invalid_response'
  if (error instanceof TypeError) return 'network'
  return 'general'
}

function check(name, failureType = null, statusCode = null) {
  if (!failureType) return { name, status: 'completed' }
  console.warn(`${name} check failed`, { failureType, statusCode })
  return {
    name,
    status: 'unavailable',
    message: FAILURE_MESSAGES[failureType] || FAILURE_MESSAGES.general,
  }
}

async function withTimeout(operation, milliseconds) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), milliseconds)
  try {
    return await operation(controller.signal)
  } catch (error) {
    return { failureType: requestFailureType(error) }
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
  const outcome = await withTimeout(async (signal) => {
    const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      signal,
      headers: {
        Accept: 'application/rdap+json, application/json',
        'User-Agent': 'VerifyFirst URL verification',
      },
    })
    const failureType = httpFailureType(response.status)
    if (failureType) return { failureType, statusCode: response.status }

    let data
    try {
      data = await response.json()
    } catch {
      return { failureType: 'invalid_response' }
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { failureType: 'invalid_response' }
    }
    const events = data.events === undefined ? [] : data.events
    if (!Array.isArray(events) || events.some((event) => !event || typeof event !== 'object' || Array.isArray(event))) {
      return { failureType: 'invalid_response' }
    }

    let domainAgeDays = null
    for (const event of events) {
      if (event.eventAction === 'registration' || event.eventAction === 'registered') {
        if (event.eventDate !== undefined && typeof event.eventDate !== 'string') {
          return { failureType: 'invalid_response' }
        }
        if (event.eventDate) {
          const registeredAt = Date.parse(event.eventDate)
          if (!Number.isFinite(registeredAt)) return { failureType: 'invalid_response' }
          domainAgeDays = Math.max(0, Math.floor((Date.now() - registeredAt) / 86400000))
        }
        break
      }
    }
    if (domainAgeDays === null) return { failureType: 'invalid_response' }
    return { domainAgeDays }
  }, 8000)

  if (outcome.failureType) {
    return { domainAgeDays: null, check: check('Domain registration data', outcome.failureType, outcome.statusCode) }
  }
  return { domainAgeDays: outcome.domainAgeDays, check: check('Domain registration data') }
}

async function inspectWebsite(value) {
  let target
  try {
    target = parseUrl(value)
    if (target.protocol !== 'http:' && target.protocol !== 'https:') {
      return { pageText: '', check: check('Website content', 'invalid_response') }
    }
  } catch {
    return { pageText: '', check: check('Website content', 'invalid_response') }
  }

  const outcome = await withTimeout(async (signal) => {
    const response = await fetch(target, { signal, redirect: 'follow' })
    const failureType = httpFailureType(response.status)
    if (failureType) return { failureType, statusCode: response.status }
    if (!(response.headers.get('content-type') || '').toLowerCase().includes('text/html')) {
      return { failureType: 'invalid_response' }
    }

    let html
    try {
      html = (await response.text()).slice(0, 300000)
    } catch {
      return { failureType: 'invalid_response' }
    }
    const pageText = html
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 12000)
    if (!pageText) return { failureType: 'invalid_response' }
    return { pageText }
  }, 8000)

  if (outcome.failureType) {
    return { pageText: '', check: check('Website content', outcome.failureType, outcome.statusCode) }
  }
  return { pageText: outcome.pageText, check: check('Website content') }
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
  if (!apiKey) return { aiAssessment: null, check: check('AI scam analysis', 'unavailable') }

  const prompt = [
    'Analyze this content for fraud/phishing/scam indicators.',
    'Do not claim that a page asks for money unless an explicit payment request is present.',
    'For clean-looking internship or job links, classify structural uncertainty as CAUTION / UNVERIFIED FUNNEL and distinguish factual findings from pattern-based advisory.',
    'Return concise JSON with keys ai_assessment, ai_risk_adjustment (0-20), whatWeFound, and patternAdvisory.',
    `Mode: ${mode}. Content: ${JSON.stringify(payload)}`,
  ].join(' ')

  const outcome = await withTimeout(async (signal) => {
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
    const failureType = httpFailureType(response.status)
    if (failureType) return { failureType, statusCode: response.status }

    let responseData
    try {
      responseData = await response.json()
    } catch {
      return { failureType: 'invalid_response' }
    }
    const content = responseData?.choices?.[0]?.message?.content
    if (typeof content !== 'string' || !content.trim()) return { failureType: 'invalid_response' }

    let assessment
    try {
      assessment = JSON.parse(content)
    } catch {
      return { failureType: 'invalid_response' }
    }
    const adjustment = assessment?.ai_risk_adjustment
    if (
      !assessment
      || typeof assessment.ai_assessment !== 'string'
      || typeof adjustment !== 'number'
      || !Number.isFinite(adjustment)
      || adjustment < 0
      || adjustment > 20
      || !Array.isArray(assessment.whatWeFound)
      || !assessment.whatWeFound.every((item) => typeof item === 'string')
      || !Array.isArray(assessment.patternAdvisory)
      || !assessment.patternAdvisory.every((item) => typeof item === 'string')
    ) {
      return { failureType: 'invalid_response' }
    }
    return { aiAssessment: content }
  }, 12000)

  if (outcome.failureType) {
    return {
      aiAssessment: null,
      check: check('AI scam analysis', outcome.failureType, outcome.statusCode),
    }
  }
  return { aiAssessment: outcome.aiAssessment, check: check('AI scam analysis') }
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
            return { domainAgeDays: null, check: check('Domain registration data', 'invalid_response') }
          }
          return inspectDomain(domain)
        })(),
        inspectWebsite(value),
      ]).then(([domain, website]) => ({
        domainAgeDays: domain.domainAgeDays,
        pageText: website.pageText,
        checks: [domain.check, website.check],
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
  const verificationChecks = [
    check('Scam pattern analysis'),
    ...(destination?.checks || []),
    ai.check,
  ]
  const partial = verificationChecks.some((item) => item.status === 'unavailable')
  const scoreAvailable = !partial || analysis.riskScore >= 35
  const finalScore = scoreAvailable ? analysis.riskScore : null
  let resultVerdict
  let resultSummary
  let redFlags = analysis.redFlags

  if (partial && analysis.riskScore < 35) {
    resultVerdict = 'PARTIAL CHECK'
    resultSummary = 'Some verification checks could not be completed. No strong warnings were detected by the checks that completed, but this is not a safe or genuine result. Please retry before trusting it.'
    if (redFlags.length === 1 && redFlags[0] === 'No strong heuristic red flags detected') {
      redFlags = ['No strong heuristic red flags detected by completed checks']
    }
  } else {
    resultVerdict = verdict(analysis.riskScore)
    resultSummary = summary(analysis.riskScore)
    if (partial) resultSummary += ' Some checks could not be completed; findings reflect completed checks only.'
  }

  return {
    mode,
    analysisReferenceId: randomUUID(),
    riskScore: finalScore,
    verdict: resultVerdict,
    summary: resultSummary,
    redFlags,
    recommendations: analysis.recommendations,
    aiAssessment: ai.aiAssessment,
    analysisTier: analysis.analysisTier || null,
    whatWeFound: analysis.whatWeFound || [],
    patternAdvisory: analysis.patternAdvisory || [],
    verificationStatus: partial ? 'partial' : 'complete',
    verificationChecks,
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
        { detail: FAILURE_MESSAGES.general },
        500,
      )
    }
  },
}
