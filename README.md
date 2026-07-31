# Visual AI Agent

Permission-based browser activity monitor: Chrome Extension → Express/MongoDB backend → React dashboard, with AI-generated screenshot summaries.

## Structure

```
visual-ai-agent/
├── extension/     Chrome Extension (Manifest V3)
├── backend/       Express REST API + MongoDB
├── dashboard/     React + TypeScript + Tailwind dashboard
└── docs/          PRD.md
```

## 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set MONGO_URI, OPENAI_API_KEY (or GEMINI_API_KEY)
npm run dev
```

Requires a running MongoDB instance (local `mongod` or MongoDB Atlas connection string).
Server starts on `http://localhost:5000`. Health check: `GET /health`.

## 2. Dashboard Setup

```bash
cd dashboard
npm install
npm run dev
```

Opens on `http://localhost:5173`. Talks to the backend at `http://localhost:5000`.

## 3. Extension Setup

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked** → select the `extension/` folder
4. Pin the extension, click the icon, hit **Enable Monitoring**

The extension captures the active tab every 5 seconds and POSTs it to the backend. Make sure the backend is running first, or captures will silently fail (check the service worker console via `chrome://extensions` → "service worker" link).

## API Reference

| Method | Endpoint | Description |
|--------|----------|--------------|
| POST | `/api/activity` | Upload activity (url, title, timestamp, screenshot base64) |
| GET | `/api/activity` | List activities (`?search=&startDate=&endDate=&page=&limit=`) |
| GET | `/api/activity/:id` | Get single activity |
| DELETE | `/api/activity/:id` | Delete activity |

## Notes

- AI provider is swappable via `AI_PROVIDER=openai|gemini` in `backend/.env`. Logic lives in `backend/controllers/aiService.js`.
- AI analysis runs asynchronously after upload so the API response stays fast; the dashboard picks up `aiSummary` on next fetch/poll.
- Screenshots are stored on disk under `backend/uploads/` and served statically at `/uploads/<file>`.
- For production: swap disk storage for S3/Cloud storage, add auth (currently optional per PRD scope), and move secrets out of `.env` into a proper secrets manager.

## Roadmap (from PRD §15)

OCR from screenshots, productivity scoring, daily activity reports, user authentication, real-time monitoring via WebSockets, multi-browser support, video recording mode, team analytics.
