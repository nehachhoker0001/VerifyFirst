const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "rebrand.ly"]
const SUSPICIOUS_TLDS = ["xyz", "top", "tk", "ml", "ga", "cf", "click", "buzz"]
const URGENCY = ["urgent", "immediately", "act now", "within 24", "limited time", "final notice",
  "account suspended", "verify now", "expires", "last chance"]
const CREDENTIAL = ["password", "otp", "credit card", "debit card", "cvv", "bank details",
  "social security", "login", "credential"]
const MONEY = ["lottery", "prize", "winner", "investment", "guaranteed profit",
  "crypto", "bitcoin", "usdt", "double your money"]
const JOB_SCAMS = ["registration fee", "processing fee", "security deposit", "refundable deposit",
  "whatsapp interview", "telegram interview", "upfront", "training fee"]
const BRANDS = ["paypal", "bank", "microsoft", "google", "apple", "amazon", "netflix"]

function addFlag(flags, text) {
  if (!flags.includes(text)) flags.push(text)
}

function verdict(score) {
  if (score >= 55 && score < 70) return "CAUTION / UNVERIFIED FUNNEL"
  if (score >= 70) return "High Risk / Fraud"
  if (score >= 35) return "Suspicious"
  return "Safe"
}

function summary(mode, score) {
  const label = verdict(score)
  if (label === "CAUTION / UNVERIFIED FUNNEL") {
    return "No explicit fee is visible on the surface, but the destination lacks verifiable corporate identity or uses an unverified application funnel. Pause and verify independently."
  }
  if (label === "High Risk / Fraud") {
    return "Strong indicators of a scam or fraudulent request were detected. Treat this content as untrusted."
  }
  if (label === "Suspicious") {
    return "This content has multiple warning signs and should be independently verified before any action."
  }
  return "No strong scam indicators were found, but heuristics are not definitive; remain cautious."
}

function analyzeUrl(value, mode = "url") {
  const flags = []
  let score = 0
  const structured = { whatWeFound: [], patternAdvisory: [], analysisTier: null }
  const clean = value.trim()
  let host = ""
  let parsed
  try {
    parsed = new URL(clean.includes("://") ? clean : `http://${clean}`)
    host = (parsed.hostname || "").toLowerCase().replace(/\.$/, "")
  } catch (_) {}

  if (clean && !clean.toLowerCase().startsWith("https://")) {
    addFlag(flags, "Missing HTTPS or uses insecure/unencrypted transport")
    score += 18
  }
  if (host && SHORTENERS.some((domain) => host === domain || host.endsWith(`.${domain}`))) {
    addFlag(flags, "Uses URL shortener")
    score += 22
  }
  if (/(^|\/)(forms\.gle|docs\.google\.com\/forms|tally\.so)(\/|$)/.test(clean.toLowerCase())) {
    addFlag(flags, "Internship/job link uses a third-party form builder instead of an official company careers domain")
    score += 24
  }
  const tld = host.includes(".") ? host.split(".").pop() : ""
  if (SUSPICIOUS_TLDS.includes(tld)) {
    addFlag(flags, `Uses suspicious top-level domain .${tld}`)
    score += 18
  }
  const low = clean.toLowerCase()
  if (parsed && parsed.username && parsed.password) {
    addFlag(flags, "Contains deceptive @ character in URL authority")
    score += 20
  } else if (parsed && (parsed.username || parsed.password)) {
    addFlag(flags, "Contains deceptive @ character in URL authority")
    score += 20
  } else if (low.includes("@") && (parsed?.host || "").includes("@")) {
    addFlag(flags, "Contains deceptive @ character in URL authority")
    score += 20
  }
  if (/(?:login|verify|secure|update)[-_]?[a-z]*/.test(low) &&
      !/^https:\/\/(www\.)?(paypal|microsoft|google|apple|amazon|netflix)\./.test(low)) {
    addFlag(flags, "URL contains possible credential or account-verification lure")
    score += 12
  }
  if (BRANDS.some((brand) => new RegExp(`${brand}\\S*\\.(?:com|net|org)`).test(host) && !host.endsWith(`${brand}.com`))) {
    addFlag(flags, "Possible brand/domain impersonation")
    score += 25
  }
  for (const brand of BRANDS) {
    if (host.includes(brand) && host !== `${brand}.com` && host !== `www.${brand}.com`) {
      addFlag(flags, `Possible ${brand.charAt(0).toUpperCase()}${brand.slice(1)} impersonation or typosquatting`)
      score += 18
      break
    }
  }
  if (/(?:amaz0n|micr0soft|goog1e|paypa1|app1e|netf1ix)/.test(host)) {
    addFlag(flags, "Possible brand-name typosquatting (look-alike characters)")
    score += 25
  }
  if (/\d{3,}/.test(host)) {
    addFlag(flags, "Domain contains unusual numeric sequences")
    score += 8
  }
  let genericForm = /(forms\.gle|docs\.google\.com\/forms|tally\.so)/.test(clean.toLowerCase())
  if (mode === "job") {
    genericForm = genericForm || SHORTENERS.some((domain) => host === domain || host.endsWith(`.${domain}`))
  }
  if (genericForm) {
    score = Math.min(Math.max(score, 55), 70)
    structured.analysisTier = "CAUTION / UNVERIFIED FUNNEL"
    structured.whatWeFound = [
      "No upfront fee is visible on the available page text.",
      "The link uses a generic form or shortener instead of an explicit verifiable official company careers domain.",
    ]
    structured.patternAdvisory = [
      "Unverified internship forms that collect student phone numbers or email addresses can lead to later calls or WhatsApp messages requesting registration, training, or certificate fees.",
      "A genuine internship may be unpaid or paid, but it should not require candidates to pay to apply or obtain an offer.",
    ]
  }
  if (!flags.length) addFlag(flags, "No strong heuristic red flags detected")

  return {
    riskScore: Math.min(score, 100),
    redFlags: flags,
    structured,
    recommendations: [
      "Do not enter passwords or payment information unless you independently verify the destination.",
      "Open the official organization website by typing its address or using a trusted bookmark.",
      "Scan the URL with a reputable link scanner and confirm the certificate before proceeding.",
    ],
  }
}

function analyzeText(mode, sender = "", subject = "", body = "") {
  const combined = `${sender}\n${subject}\n${body}`.toLowerCase()
  const flags = []
  let score = 0
  const structured = { whatWeFound: [], patternAdvisory: [], analysisTier: null }

  if (URGENCY.some((phrase) => combined.includes(phrase))) {
    addFlag(flags, "High-urgency language")
    score += 12
  }
  if (CREDENTIAL.some((phrase) => combined.includes(phrase))) {
    addFlag(flags, "Requests credentials or sensitive personal/financial information")
    score += 16
  }
  if (mode === "email") {
    const senderLow = sender.toLowerCase().trim()
    if (senderLow) {
      for (const brand of BRANDS) {
        if (senderLow.includes(brand) &&
            !new RegExp(`@(?:[a-z0-9-]+\\.)*${brand}\\.[a-z]{2,}$`).test(senderLow)) {
          addFlag(flags, `Sender may spoof or impersonate ${brand.charAt(0).toUpperCase()}${brand.slice(1)}`)
          score += 22
          break
        }
      }
      if (/@(gmail|yahoo|outlook|hotmail)\./.test(senderLow)) {
        addFlag(flags, "Uses a public email provider for potentially official communication")
        score += 8
      }
    }
    if (/http:\/\/|bit\.ly|tinyurl/.test(combined)) {
      addFlag(flags, "Contains an insecure or shortened link")
      score += 14
    }
  }
  if (mode === "whatsapp") {
    if (combined.includes("chat.whatsapp.com") || combined.includes("whatsapp.com")) {
      addFlag(flags, "Contains a WhatsApp invite or external message link")
      score += 6
    }
    if (MONEY.some((phrase) => combined.includes(phrase))) {
      addFlag(flags, "Promotes lottery, investment, or guaranteed-money claims")
      score += 18
    }
    if (/forward(ed)? (?:this )?(?:message )?(to|and)/.test(combined)) {
      addFlag(flags, "Uses viral forwarding pressure")
      score += 10
    }
    if (/((admin|officer|executive|ceo).*(impersonat|pretend)|impersonat)/.test(combined)) {
      addFlag(flags, "Possible impersonation of an authority figure")
      score += 18
    }
    if (/((guaranteed|daily).*(return|profit)|task.*(profit|payment)|crypto)/.test(combined)) {
      addFlag(flags, "Crypto/task-group guaranteed-return or payment lure")
      score += 22
    }
  }
  if (mode === "job") {
    for (const phrase of JOB_SCAMS) {
      if (combined.includes(phrase)) {
        addFlag(flags, `Asks for an upfront or suspicious fee: “${phrase}”`)
        score += 24
        break
      }
    }
    if (/@(gmail|yahoo|outlook|hotmail)\./.test(sender.toLowerCase())) {
      addFlag(flags, "Recruiter uses a free/public email domain instead of an official company domain")
      score += 18
    }
    if (/(?:₹|rs\.?|usd|\$)\s?\d[\d,]*(?:k| lakh)?\s*(?:per day|\/day|per week|\/week)/.test(combined)) {
      addFlag(flags, "Promises unusually high or unrealistic compensation")
      score += 15
    }
    if (/whatsapp|telegram.*(?:interview|hire|job)|(?:whatsapp|telegram).*(interview|hire|job)/.test(combined)) {
      addFlag(flags, "Uses messaging apps as the primary hiring/interview channel")
      score += 12
    }
    if (/no experience.*(job|salary|stipend)|easy (?:money|income)/.test(combined)) {
      addFlag(flags, "Claims easy hiring or income with no experience")
      score += 12
    }
  }
  if (mode === "email" && /(payment|refund|invoice|tax).*(bank|account|wire|gift card)/.test(combined)) {
    addFlag(flags, "Financial fraud or payment redirection indicators")
    score += 18
  }
  if (mode === "otp") {
    const otpContext = /\b(?:otp|one.?time password|verification code|passcode)\b/.test(combined)
    const hasCode = /\b\d{4,8}\b/.test(combined)
    const shareRequest = /(share|send|forward|tell|provide).*(otp|code|password)|(otp|code).*(share|send|forward)/.test(combined)
    if (otpContext || hasCode) {
      addFlag(flags, "Authentication code detected in message")
      score += 8
    }
    if (shareRequest) {
      addFlag(flags, "OTP social engineering detected — NEVER SHARE THIS OTP")
      score += 42
    }
    if (/blocked in|suspend(ed)? in|kyc|account.*(block|suspend)/.test(combined)) {
      addFlag(flags, "Account-block/KYC pressure tactic")
      score += 18
    }
    if (/bit\.ly|tinyurl|t\.co|http:\/\//.test(combined)) {
      addFlag(flags, "URL shortener or insecure link inside SMS")
      score += 22
    }
    if (/upi|mandate|payment request|collect request|delivery fee|customs fee/.test(combined)) {
      addFlag(flags, "Unauthorized UPI/payment or delivery-fee scam indicators")
      score += 22
    }
    if (/((prize|refund|cashback|reward).*(otp|code)|(otp|code).*(prize|refund|cashback|reward))/.test(combined)) {
      addFlag(flags, "OTP requested for prize/refund/reward lure")
      score += 25
    }
  }
  if (!flags.length) addFlag(flags, "No strong heuristic red flags detected")

  const recommendations = [
    "Do not respond or share personal, login, or payment information.",
    "Verify the claim independently using contact details from the organization's official website.",
    "Report the message to your organization or platform's abuse channel.",
  ]
  if (mode === "job") recommendations.push("Verify the role on the company's official careers portal and confirm the recruiter by a trusted channel.")
  if (mode === "otp") recommendations.push("Never share or forward an OTP or verification code. Contact your bank/provider using its official number.")
  return { riskScore: Math.min(score, 100), redFlags: flags, recommendations, structured }
}

export function fallbackAnalyze(payload) {
  let analysis
  if (payload.mode === "url") {
    analysis = analyzeUrl(payload.url || "", payload.mode)
  } else {
    analysis = analyzeText(payload.mode, payload.sender || "", payload.subject || "", payload.body || "")
  }
  const score = analysis.riskScore
  return {
    mode: payload.mode,
    riskScore: score,
    verdict: verdict(score),
    summary: summary(payload.mode, score),
    redFlags: analysis.redFlags,
    recommendations: analysis.recommendations,
    analysisTier: analysis.structured?.analysisTier || null,
    whatWeFound: analysis.structured?.whatWeFound || [],
    patternAdvisory: analysis.structured?.patternAdvisory || [],
    aiAssessment: null,
  }
}
