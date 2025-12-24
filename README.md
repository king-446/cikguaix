# Cikgu AIx - Prototype

This repository contains a minimal prototype for Cikgu AIx: an AI-powered math tuition replacement for Malaysian students.

Goal for this demo:
- Backend: /api/generate-question - generate a math question + step-by-step solution via OpenAI
- Frontend: simple React demo to request a generated question and show solution + tiny whiteboard canvas

Quick start (local):

1. Set environment variables: copy `.env.example` to `.env` and fill `OPENAI_API_KEY`.

2. Install dependencies separately in `backend` and `frontend`:

   - Backend:
     cd backend
     npm install
     npm run dev

   - Frontend:
     cd frontend
     npm install
     npm run dev

3. Open the frontend dev server (usually http://localhost:5173) and try the demo.

Notes:
- This is a simple demo to show the question generator + UI. It uses an in-memory cache and doesn’t persist data.
- Replace the OpenAI model name or switch to your preferred provider in `backend/index.js`.

License: MIT
