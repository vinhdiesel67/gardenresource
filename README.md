# 🌿 Garden Companion App

A mobile-friendly AI-powered gardening companion app with two features:

1. **Garden Analyzer** — Take/upload a photo of your garden space. The AI analyzes viability, asks follow-up questions if needed, and generates a visual crop layout with companion planting recommendations.
2. **Garden Chat (Sprout)** — A friendly, encouraging chatbot for all your gardening questions. Supports photo uploads for plant diagnosis.

## Tech Stack

- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **Backend**: Node.js + Express + TypeScript
- **AI**: Claude claude-opus-4-6 (Anthropic) with Vision

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- An [Anthropic API key](https://console.anthropic.com/)

## Setup

### 1. Install Node.js

If you don't have Node.js installed, download it from [nodejs.org](https://nodejs.org/) or use a version manager:

```bash
# Using Homebrew (macOS)
brew install node

# Using nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
nvm use 20
```

### 2. Set up the backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# Start the backend (dev mode with hot reload)
npm run dev
```

The backend runs on `http://localhost:3001`.

### 3. Set up the frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the frontend dev server
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to the backend.

### 4. Open the app

Navigate to `http://localhost:5173` in your browser. On mobile, use your machine's local IP address (e.g., `http://192.168.1.x:5173`).

## Project Structure

```
gardenresource/
├── frontend/           # React app (Vite + TypeScript + TailwindCSS)
│   └── src/
│       ├── components/
│       │   ├── Layout/         # AppShell, TabBar
│       │   ├── GardenAnalyzer/ # Photo upload, analysis, grid
│       │   └── GardenChat/     # Chatbot UI
│       ├── hooks/              # useGardenAnalysis, useChat
│       └── types/              # Shared TypeScript types
└── backend/            # Express API
    └── src/
        ├── routes/     # /api/analyze, /api/chat
        └── services/   # Claude API client
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/analyze` | Analyze garden image, returns viability + crop layout |
| POST | `/api/chat` | Streaming chat response (SSE) |
| GET | `/api/health` | Health check |

## Features

### Garden Analyzer
- Upload or take a photo (camera access on mobile)
- AI assesses sun/shade, space, drainage
- Follow-up question flow for more accurate recommendations
- Visual interactive grid showing crop placement
- Companion planting explanations
- Viability score (1-10)

### Garden Chat (Sprout)
- Streaming responses for a real-time feel
- Upload plant photos for diagnosis
- Maintains conversation history
- Warm, encouraging gardening expert persona

### Journal (Coming Soon)
- Planting & harvest logs
- Photo timeline
- Weather notes

## Environment Variables

### Backend (`backend/.env`)

```
ANTHROPIC_API_KEY=sk-ant-...   # Required: your Anthropic API key
PORT=3001                       # Optional: defaults to 3001
```
