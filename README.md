# VerifyFirst

VerifyFirst is a fraud and scam-analysis web application. It helps users assess suspicious URLs and messages across email, WhatsApp, job/internship offers, and OTP/SMS formats using transparent heuristics, with optional OpenAI enrichment.

## Features

- Analyze suspicious URLs and domains
- Inspect email, WhatsApp, job offer, and OTP/SMS messages
- Receive a 0-100 risk score, verdict, red flags, and recommendations
- Try built-in example scam cases
- Keep recent scans in local browser storage
- Configure an emergency SMS number
- Optionally send high-risk alerts through Twilio or preview alerts locally
- Optionally enrich heuristic results through OpenAI

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Python, FastAPI
- **Integrations:** OpenAI API and Twilio (optional)

## Project structure

```text
VerifyFirst/
├── backend/
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── api/
│   │   └── analyze.js
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       └── components/
│           └── ResultCard.jsx
├── .env.example
└── .gitignore
```

## Getting started

### Prerequisites

- Python 3.9 or newer
- Node.js and npm

### 1. Start the backend

From the repository root:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

In VS Code, the **Start VerifyFirst backend** task runs the API on `127.0.0.1:8000`. Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

The Vite development server proxies `/api` requests to `http://127.0.0.1:8000`. The Vercel project root should be set to `frontend`; Vercel maps `frontend/api/analyze.js` to `/api/analyze` and `frontend/api/feedback.js` to `/api/feedback`.

The Vercel function performs the same local scam-pattern analysis and, for URLs, independently checks RDAP registration data and website content. External failures are reported as unavailable checks, not as safe results. Set `OPENAI_API_KEY` in Vercel project environment variables to enable optional AI enrichment.

The feedback function forwards requests to the separately hosted FastAPI backend. Set `VERIFYFIRST_BACKEND_URL` in Vercel to that backend's HTTPS origin. The backend must use persistent storage; Vercel's function filesystem is not suitable for the SQLite database. Configure `VERIFYFIRST_FEEDBACK_DB` on the backend to point to a durable mounted path. Set `VERIFYFIRST_ADMIN_TOKEN` on the backend to protect feedback review endpoints.

## Optional integrations

The application runs with local heuristic analysis when no optional credentials are configured.

### OpenAI enrichment

Set `OPENAI_API_KEY` to enable optional AI enrichment in the local backend and Vercel function:

```bash
export OPENAI_API_KEY="your_key_here"
```

The backend will then request an additional AI assessment. If the key is absent or the provider request fails, heuristic analysis remains available.

### Twilio SMS alerts

To attempt real SMS delivery, configure:

```bash
export TWILIO_ACCOUNT_SID="..."
export TWILIO_AUTH_TOKEN="..."
export TWILIO_FROM_NUMBER="+1..."
```

If Twilio credentials are not configured, `POST /api/send-alert` returns a local demo/simulation response.

## API

### Health check

```http
GET /api/health
```

The health endpoint reports that the API is running and identifies the configured service.

### Analyze content

```http
POST /api/analyze
Content-Type: application/json
```

URL example:

```json
{
  "mode": "url",
  "url": "https://example.com/login"
}
```

Message example:

```json
{
  "mode": "email",
  "sender": "security@example.com",
  "subject": "Urgent account notice",
  "body": "Verify your password now"
}
```

Supported modes are `url`, `email`, `whatsapp`, `job`, and `otp`.

### Report an incorrect result

```http
POST /api/feedback
Content-Type: application/json
```

The result screen submits the analysis type and source content, selected issue category, optional explanation, analysis reference, and a limited result snapshot. Do not include passwords, one-time codes, or other secrets in analyzed content or report details. Feedback is stored in SQLite at `backend/verifyfirst_feedback.sqlite3` by default; set `VERIFYFIRST_FEEDBACK_DB` to a durable database file location. Existing databases are migrated in place to add the reported content and review status fields; existing reports are retained and default to `Pending`. Only one report is accepted for each analysis reference.

Open `/?admin=feedback` to review reports. The page requires the `VERIFYFIRST_ADMIN_TOKEN` configured on the backend; it is entered in memory and is not saved in browser storage. The backend exposes authenticated `GET /api/feedback` and `PATCH /api/feedback` operations for listing reports and updating their status to `Pending`, `Reviewed`, or `Resolved`.

### Send an alert

```bash
curl -X POST http://localhost:8000/api/send-alert \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+15551234567",
    "message": "VerifyFirst warning",
    "riskScore": 90,
    "mode": "otp"
  }'
```

## Frontend scripts

Run these from the `frontend` directory:

```bash
npm run dev      # Start the Vite development server
npm run build    # Create a production build
npm run preview  # Preview the production build
```

## Privacy and disclaimer

Do not submit passwords, OTP codes, payment details, or other authentication secrets.

VerifyFirst provides defensive risk indicators and is not a guarantee of safety or fraud. An absence of red flags does not prove that content is legitimate. Independently verify important claims using official contact details or trusted sources.
