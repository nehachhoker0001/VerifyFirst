import os
import re
from typing import Optional
from urllib.parse import urlparse

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="ShieldCheck API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    mode: str = Field(pattern="^(url|email|whatsapp|job|otp)$")
    url: Optional[str] = None
    sender: Optional[str] = None
    subject: Optional[str] = None
    body: Optional[str] = None
    text: Optional[str] = None


class AlertRequest(BaseModel):
    phone: str
    message: str
    riskScore: int = 0
    mode: str = "unknown"


SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "rebrand.ly")
SUSPICIOUS_TLDS = ("xyz", "top", "tk", "ml", "ga", "cf", "click", "buzz")
URGENCY = ("urgent", "immediately", "act now", "within 24", "limited time", "final notice",
            "account suspended", "verify now", "expires", "last chance")
CREDENTIAL = ("password", "otp", "credit card", "debit card", "cvv", "bank details",
              "social security", "login", "credential")
MONEY = ("lottery", "prize", "winner", "investment", "guaranteed profit",
         "crypto", "bitcoin", "usdt", "double your money")
JOB_SCAMS = ("registration fee", "processing fee", "security deposit", "refundable deposit",
             "whatsapp interview", "telegram interview", "upfront", "training fee")
BRANDS = ("paypal", "bank", "microsoft", "google", "apple", "amazon", "netflix")


def add_flag(flags: list[str], text: str) -> None:
    if text not in flags:
        flags.append(text)


def analyze_url(value: str) -> tuple[int, list[str], list[str]]:
    flags: list[str] = []
    score = 0
    clean = value.strip()
    parsed = urlparse(clean if "://" in clean else "http://" + clean)
    host = (parsed.hostname or "").lower().rstrip(".")

    if clean and not clean.lower().startswith("https://"):
        add_flag(flags, "Missing HTTPS or uses insecure/unencrypted transport")
        score += 18
    if host and any(host == d or host.endswith("." + d) for d in SHORTENERS):
        add_flag(flags, "Uses URL shortener")
        score += 22
    tld = host.rsplit(".", 1)[-1] if "." in host else ""
    if tld in SUSPICIOUS_TLDS:
        add_flag(flags, f"Uses suspicious top-level domain .{tld}")
        score += 18
    low = clean.lower()
    if "@" in (parsed.netloc or ""):
        add_flag(flags, "Contains deceptive @ character in URL authority")
        score += 20
    if re.search(r"(?:login|verify|secure|update)[-_]?[a-z]*", low) and not re.match(r"https://(www\.)?(paypal|microsoft|google|apple|amazon|netflix)\.", low):
        add_flag(flags, "URL contains possible credential or account-verification lure")
        score += 12
    if any(re.search(rf"{brand}\S*\.(?:com|net|org)", host) and not host.endswith(f"{brand}.com") for brand in BRANDS):
        add_flag(flags, "Possible brand/domain impersonation")
        score += 25
    # Common typosquatting patterns
    for brand in BRANDS:
        if brand in host and host not in (f"{brand}.com", f"www.{brand}.com"):
            add_flag(flags, f"Possible {brand.title()} impersonation or typosquatting")
            score += 18
            break
    if re.search(r"(?:amaz0n|micr0soft|goog1e|paypa1|app1e|netf1ix)", host):
        add_flag(flags, "Possible brand-name typosquatting (look-alike characters)")
        score += 25
    if re.search(r"\d{3,}", host):
        add_flag(flags, "Domain contains unusual numeric sequences")
        score += 8
    if not flags:
        add_flag(flags, "No strong heuristic red flags detected")
    recommendations = [
        "Do not enter passwords or payment information unless you independently verify the destination.",
        "Open the official organization website by typing its address or using a trusted bookmark.",
        "Scan the URL with a reputable link scanner and confirm the certificate before proceeding.",
    ]
    return min(score, 100), flags, recommendations


def analyze_text(mode: str, sender: str, subject: str, body: str) -> tuple[int, list[str], list[str]]:
    combined = f"{sender}\n{subject}\n{body}".lower()
    flags: list[str] = []
    score = 0

    for phrase in URGENCY:
        if phrase in combined:
            add_flag(flags, "High-urgency language")
            score += 12
            break
    for phrase in CREDENTIAL:
        if phrase in combined:
            add_flag(flags, "Requests credentials or sensitive personal/financial information")
            score += 16
            break
    if mode == "email":
        sender_low = sender.lower().strip()
        if sender_low:
            for brand in BRANDS:
                if brand in sender_low and not re.search(rf"@(?:[a-z0-9-]+\.)*{brand}\.[a-z]{{2,}}$", sender_low):
                    add_flag(flags, f"Sender may spoof or impersonate {brand.title()}")
                    score += 22
                    break
            if re.search(r"@(gmail|yahoo|outlook|hotmail)\.", sender_low):
                add_flag(flags, "Uses a public email provider for potentially official communication")
                score += 8
        if re.search(r"(?:http://|bit\.ly|tinyurl)", combined):
            add_flag(flags, "Contains an insecure or shortened link")
            score += 14
    if mode == "whatsapp":
        if "chat.whatsapp.com" in combined or "whatsapp.com" in combined:
            add_flag(flags, "Contains a WhatsApp invite or external message link")
            score += 6
        for phrase in MONEY:
            if phrase in combined:
                add_flag(flags, "Promotes lottery, investment, or guaranteed-money claims")
                score += 18
                break
        if re.search(r"forward(ed)? (?:this )?(?:message )?(to|and)", combined):
            add_flag(flags, "Uses viral forwarding pressure")
            score += 10
        if re.search(r"(admin|officer|executive|ceo).*(impersonat|pretend)|impersonat", combined):
            add_flag(flags, "Possible impersonation of an authority figure")
            score += 18
        if re.search(r"(guaranteed|daily).*(return|profit)|task.*(profit|payment)|crypto", combined):
            add_flag(flags, "Crypto/task-group guaranteed-return or payment lure")
            score += 22
    if mode == "job":
        for phrase in JOB_SCAMS:
            if phrase in combined:
                add_flag(flags, f"Asks for an upfront or suspicious fee: “{phrase}”")
                score += 24
                break
        if re.search(r"@(gmail|yahoo|outlook|hotmail)\.", sender.lower()):
            add_flag(flags, "Recruiter uses a free/public email domain instead of an official company domain")
            score += 18
        if re.search(r"(?:₹|rs\.?|usd|\$)\s?\d[\d,]*(?:k| lakh)?\s*(?:per day|/day|per week|/week)", combined):
            add_flag(flags, "Promises unusually high or unrealistic compensation")
            score += 15
        if re.search(r"(whatsapp|telegram).*(interview|hire|job)", combined):
            add_flag(flags, "Uses messaging apps as the primary hiring/interview channel")
            score += 12
        if re.search(r"no experience.*(job|salary|stipend)|easy (?:money|income)", combined):
            add_flag(flags, "Claims easy hiring or income with no experience")
            score += 12

    if mode == "email" and re.search(r"(payment|refund|invoice|tax).*(bank|account|wire|gift card)", combined):
        add_flag(flags, "Financial fraud or payment redirection indicators")
        score += 18

    if mode == "otp":
        otp_context = re.search(r"\b(?:otp|one.?time password|verification code|passcode)\b", combined)
        has_code = bool(re.search(r"\b\d{4,8}\b", combined))
        share_request = re.search(r"(share|send|forward|tell|provide).*(otp|code|password)|(otp|code).*(share|send|forward)", combined)
        if otp_context or has_code:
            add_flag(flags, "Authentication code detected in message")
            score += 8
        if share_request:
            add_flag(flags, "OTP social engineering detected — NEVER SHARE THIS OTP")
            score += 42
        if re.search(r"blocked in|suspend(ed)? in|kyc|account.*(block|suspend)", combined):
            add_flag(flags, "Account-block/KYC pressure tactic")
            score += 18
        if re.search(r"bit\.ly|tinyurl|t\.co|http://", combined):
            add_flag(flags, "URL shortener or insecure link inside SMS")
            score += 22
        if re.search(r"upi|mandate|payment request|collect request|delivery fee|customs fee", combined):
            add_flag(flags, "Unauthorized UPI/payment or delivery-fee scam indicators")
            score += 22
        if re.search(r"(prize|refund|cashback|reward).*(otp|code)|(otp|code).*(prize|refund|cashback|reward)", combined):
            add_flag(flags, "OTP requested for prize/refund/reward lure")
            score += 25

    if not flags:
        add_flag(flags, "No strong heuristic red flags detected")

    recommendations = [
        "Do not respond or share personal, login, or payment information.",
        "Verify the claim independently using contact details from the organization's official website.",
        "Report the message to your organization or platform's abuse channel.",
    ]
    if mode == "job":
        recommendations.append("Verify the role on the company's official careers portal and confirm the recruiter by a trusted channel.")
    if mode == "otp":
        recommendations.append("Never share or forward an OTP or verification code. Contact your bank/provider using its official number.")
    return min(score, 100), flags, recommendations


def verdict(score: int) -> str:
    if score >= 70:
        return "High Risk / Fraud"
    if score >= 35:
        return "Suspicious"
    return "Safe"


def summary(mode: str, score: int) -> str:
    label = verdict(score)
    if label == "High Risk / Fraud":
        return "Strong indicators of a scam or fraudulent request were detected. Treat this content as untrusted."
    if label == "Suspicious":
        return "This content has multiple warning signs and should be independently verified before any action."
    return "No strong scam indicators were found, but heuristics are not definitive; remain cautious."


async def ai_enrichment(mode: str, payload: dict) -> Optional[str]:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return None
    prompt = (
        "Analyze this content for fraud/phishing/scam indicators. "
        "Return concise JSON with keys ai_assessment and ai_risk_adjustment (0-20). "
        f"Mode: {mode}. Content: {payload}"
    )
    try:
        async with httpx.AsyncClient(timeout=12) as client:
            r = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={"model": "gpt-4o-mini", "messages": [{"role": "user", "content": prompt}], "temperature": 0},
            )
            r.raise_for_status()
            return r.json()["choices"][0]["message"]["content"]
    except Exception:
        return None


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "ShieldCheck"}


@app.post("/api/analyze")
async def analyze(req: AnalyzeRequest):
    if req.mode == "url":
        value = req.url or ""
        if not value.strip():
            raise HTTPException(400, "URL is required")
        score, flags, recommendations = analyze_url(value)
        ai_payload = {"url": value}
    else:
        body = req.body or req.text or ""
        if not body.strip():
            raise HTTPException(400, "Message text is required")
        score, flags, recommendations = analyze_text(req.mode, req.sender or "", req.subject or "", body)
        ai_payload = {"sender": req.sender, "subject": req.subject, "body": body}

    ai = await ai_enrichment(req.mode, ai_payload)
    return {
        "mode": req.mode,
        "riskScore": score,
        "verdict": verdict(score),
        "summary": summary(req.mode, score),
        "redFlags": flags,
        "recommendations": recommendations,
        "aiAssessment": ai,
    }


@app.post("/api/send-alert")
async def send_alert(req: AlertRequest):
    account_sid = os.getenv("TWILIO_ACCOUNT_SID")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN")
    from_number = os.getenv("TWILIO_FROM_NUMBER")
    if account_sid and auth_token and from_number:
        try:
            async with httpx.AsyncClient(timeout=12) as client:
                response = await client.post(
                    f"https://api.twilio.com/2010-04-01/Accounts/{account_sid}/Messages.json",
                    auth=(account_sid, auth_token),
                    data={"To": req.phone, "From": from_number, "Body": req.message},
                )
                response.raise_for_status()
                sid = response.json().get("sid")
            return {"status": "sent", "provider": "twilio", "sid": sid}
        except Exception as exc:
            raise HTTPException(502, f"Twilio delivery failed: {exc}")
    return {
        "status": "simulated",
        "provider": "local-demo",
        "phone": req.phone,
        "message": req.message,
    }
