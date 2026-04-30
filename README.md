## Persona-Based AI Chatbot (Scaler Academy — Assignment 01)

Chat with three Scaler/InterviewBit personalities via persona-specific **system prompts**:
- Anshuman Singh
- Abhimanyu Saxena
- Kshitij Mishra

### Features
- **Persona switcher** (switching resets the conversation)
- **Suggestion chips** per persona
- **Typing indicator** during API calls
- **Mobile responsive** layout
- Backend uses **Gemini** (API key only in env vars)
- Friendly API error handling

### Tech stack
- **Frontend**: React (Vite)
- **Backend**: Node.js (Express)
- **LLM**: Gemini

### Local setup

Create env files:
- Copy `backend/.env.example` → `backend/.env`
- Copy `frontend/.env.example` → `frontend/.env`

Set your Gemini key:
- Set `GEMINI_API_KEY=...` (and optionally `GEMINI_MODEL`)

Run backend:

```bash
cd backend
npm install
npm run dev
```

Run frontend (new terminal):

```bash
cd frontend
npm install
npm run dev
```

Open:
- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:8080/health`

### Deployment
- **Frontend**: deploy `frontend/` to Vercel/Netlify.
  - Set `VITE_API_BASE_URL` to your backend URL.
- **Backend**: deploy `backend/` to Railway/Render/Fly.
  - Set env vars from `backend/.env.example`.
  - Ensure `CORS_ORIGIN` includes your deployed frontend URL.

### Docs required by assignment
- `prompts.md`: all three system prompts + annotations
- `reflection.md`: 300–500 word reflection

