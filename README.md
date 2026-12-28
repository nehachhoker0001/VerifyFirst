# ShieldCheck

ShieldCheck is a hackathon-ready fraud, phishing, and scam detection MVP. It combines transparent heuristics with an optional OpenAI enrichment placeholder.

## Project structure

```text
shieldcheck/
├── backend/
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── .env.example
└── .gitignore
```

## Run locally

### 1. Backend

From the project root:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

Optional AI enrichment:

```bash
export OPENAI_API_KEY="your_key_here"
```

Optional real SMS delivery (otherwise `/api/send-alert` returns a local demo/simulation response):

```bash
export TWILIO_ACCOUNT_SID="..."
export TWILIO_AUTH_TOKEN="..."
export TWILIO_FROM_NUMBER="+1..."
```

Without a key, ShieldCheck runs fully using heuristic analysis. The backend is at `http://localhost:8000`; API docs are at `http://localhost:8000/docs`.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## API

`POST /api/analyze`

URL example:

```json
{"mode":"url","url":"https://example.com/login"}
```

Text example:

```json
{"mode":"email","sender":"security@example.com","subject":"Urgent account notice","body":"Verify your password now"}
```

Modes are `url`, `email`, `whatsapp`, `job`, and `otp`.

SMS alert:

```bash
curl -X POST http://localhost:8000/api/send-alert \
  -H 'Content-Type: application/json' \
  -d '{"phone":"+15551234567","message":"ShieldCheck warning","riskScore":90,"mode":"otp"}'
```

## AI integration

`ai_enrichment()` in `backend/main.py` is the placeholder integration point. Set `OPENAI_API_KEY` to enable it. Replace or extend the call for Gemini or another provider as needed. Heuristic results remain available if AI is absent or unavailable.

## Disclaimer

This MVP provides defensive risk indicators, not a guarantee or a substitute for professional security review.
