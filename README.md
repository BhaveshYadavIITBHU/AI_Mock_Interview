# 🚀 NEXAI — AI-Powered Mock Interview & Proctoring Platform

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8.1-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/TensorFlow.js-COCO--SSD-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white" alt="TensorFlow.js" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js Express" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/PostgreSQL-Neon_Cloud-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Google-Gemini_AI-8E75C2?style=for-the-badge&logo=google&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
</p>

---

## 🌐 Live Production Deployments

| Component | Platform | URL |
| :--- | :--- | :--- |
| **Frontend Web App** | **Vercel** | [https://ai-mock-interview-blue-eight.vercel.app](https://ai-mock-interview-blue-eight.vercel.app) |
| **Backend REST API** | **Render** | [https://ai-mock-interview-xnfn.onrender.com](https://ai-mock-interview-xnfn.onrender.com) |
| **Database** | **Neon Cloud** | Serverless PostgreSQL with Connection Pooling |

---

## 📖 Overview

**NEXAI** is an autonomous, full-stack technical interview preparation and remote proctoring platform designed for university placements, engineering students, and software developers. 

Unlike traditional static mock interview portals that use pre-baked question banks, NEXAI dynamically crafts role-specific technical assessments using **Google Gemini AI**, enforces zero-server-overhead academic integrity using **on-device Computer Vision (TensorFlow.js + COCO-SSD)**, and computes comprehensive evaluation reports with dimensional feedback and code critique.

---

## 🏗️ System Architecture

![System Architecture](img/system_architecture.png)

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React 19 + Vite + Tailwind CSS)"]
        UI["Interactive Interview Room"]
        TF["TensorFlow.js + COCO-SSD (On-Device Vision)"]
        Speech["Web Speech API (Voice Dictation)"]
        Axios["Axios (Silent JWT Token Rotation Interceptor)"]
    end

    subgraph Server["Backend API (Express.js on Node.js)"]
        Gateway["API Gateway & Rate Limiter"]
        Auth["Passport.js Google OAuth 2.0 & JWT"]
        Service["Interview Generation & Grading Service"]
        Tx["Prisma $transaction (ACID Consistent)"]
    end

    subgraph External["External Cloud & AI Services"]
        Gemini["Google Gemini 1.5 Flash / Pro (Resilient Cascade)"]
        NeonDB[("Neon Cloud PostgreSQL")]
    end

    UI -->|HTTPS Requests + Bearer Access Token| Gateway
    TF -->|Real-Time Detection Alerts| UI
    Speech -->|Hands-Free Voice Ingestion| UI
    Axios -->|POST /api/auth/refresh with HttpOnly Cookie| Gateway
    Gateway --> Auth --> Service
    Service -->|Dynamic Prompt + Schema Guard| Gemini
    Service -->|Atomic Writes & Cascades| Tx --> NeonDB
```

---

## ✨ Key Features

### 🧠 1. Dynamic AI Question Synthesis & Strict JSON Schema
- **Google Gemini Engine** with automated fallback cascade (`gemini-2.5-flash` $\to$ `gemini-2.0-flash` $\to$ `gemini-1.5-flash` $\to$ `gemini-1.5-pro`).
- Ingests candidate profile (Target Job Role, Experience Level, Core Tech Stack) and optional uploaded PDF Resume text.
- Generates a balanced 15-question technical assessment:
  - **10 Multiple Choice Questions (MCQs)** with 4 distinct options.
  - **5 In-Depth Open-Ended Technical / Coding Challenges**.
- **Defensive Parsing:** Enforces strict machine-parseable JSON with regex cleansing to eliminate conversational markdown fences.

### 🛡️ 2. Real-Time Computer Vision Anti-Cheat Proctoring (TensorFlow.js)
![Proctoring State Machine](img/proctoring_state_machine.png)
- **Edge Object Detection:** Integrates `@tensorflow/tfjs` and `@tensorflow-models/coco-ssd` running directly in the candidate's browser via WebGL (zero server GPU cost).
- **Candidate Presence Tracking:** Detects candidate absence and alerts if the user leaves the webcam frame (with a 2-cycle debounce to filter out natural blinks/head turns).
- **Multiple Person Detection:** Immediately flags unauthorized secondary assistance or additional faces.
- **Unauthorized Gadget Detection:** Identifies contraband devices (`cell phone`, `laptop`, `book`).
- **Browser State Enforcement:** Uses HTML5 `visibilitychange`, window `blur`, and the Fullscreen API.
- **3-Strike Termination Engine:** Logs progressive warnings (`1/3`, `2/3`) and automatically terminates compromised sessions on strike 3.
- **System Check Gate:** Locks the assessment start button until both camera hardware and the AI vision neural network are verified and active.

### 🎙️ 3. Hands-Free Voice Dictation & Code Sandbox
- **Speech-to-Text Transcription:** Integrated **Web Speech API** (`webkitSpeechRecognition`) enables candidates to verbally explain algorithms, system design trade-offs, and architecture.
- **Tab-Indentation Support:** Textarea captures `Tab` keystrokes to insert standard 2-space code indentation without losing component focus.

### 📊 4. ACID Transactional Grading & Deep Evaluation
- **Atomic Database Commit:** Uses **`prisma.$transaction([ ... ])`** to atomically commit the interview aggregate score alongside all individual question ratings and AI feedback. Eliminates partial grading inconsistencies.
- **Dimensional Performance Scoring:** Evaluates answers against industry benchmarks (0–100 total score, 0–10 rating per question).
- **Placement Readiness Tiers:**
  - 🟢 **Placement Ready** ($\ge 80$)
  - 🟡 **Proficient** ($60 - 79$)
  - 🔴 **Needs Practice** ($< 60$)
- **Filterable Post-Interview Breakdown:** Review by *All*, *MCQs Only*, *Code Only*, or *Needs Review*.

### 🔒 5. Enterprise-Grade Security Architecture
![Dual Token Auth Flow](img/dual_token_auth_flow.png)
- **Google OAuth 2.0**: Single Sign-On via Passport.js strategy.
- **Dual-Token JWT Rotation**:
  - Short-lived **15-minute Access Token** stored strictly in JS memory and passed via `Authorization: Bearer` (mitigating XSS).
  - Long-lived **7-day Refresh Token** rotated on every `/api/auth/refresh` call inside an `httpOnly, secure, sameSite: none` cookie (cookie-only, never leaked in URL query params).
  - **Single-Flight Silent Refresh Interceptor**: Axios interceptor queues concurrent 401 retries behind one refresh call.
- **IDOR Protection:** All session queries and submissions validate `userId === req.user.userId`.
- **Submission Idempotency:** Guard prevents duplicate grading attempts and score manipulation.
- **Rate Limiting:** `express-rate-limit` enforces quotas on AI generation endpoints (max 15 requests / 15 minutes).

---

## 🔁 End-to-End Request Pipeline

![Pipeline Flow](img/pipeline_flow.png)

---

## 🛠️ Technology Stack

| Domain | Technology / Tool | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite 8.1, Tailwind CSS v4 | High-performance reactive UI with instant hot module replacement |
| **Computer Vision** | `@tensorflow/tfjs`, `@tensorflow-models/coco-ssd` | Client-side real-time object & person detection |
| **Data Viz** | Recharts, Lucide React | Visual candidate progression curves & topic distribution radar |
| **Backend** | Node.js, Express.js 5 | RESTful API Gateway and business logic orchestration |
| **Database & ORM** | PostgreSQL (Neon Cloud), Prisma ORM | Relational data persistence with strict foreign key constraints & cascading deletes |
| **AI / LLM** | Google Gemini 1.5 Flash / Pro (`@google/generative-ai`) | Dynamic interview question generation & candidate evaluation |
| **Security** | Passport.js, JWT, Helmet, Cookie-Parser, CORS | Enterprise authentication, token rotation, and HTTP hardening |
| **Testing** | Pytest, Node Test Runner | Characterization test suite validating auth, proctoring, and data integrity |

---

## 📂 Project Structure

```
AI-Mock-Interview/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma         # PostgreSQL schema (User, Interview, Question)
│   ├── src/
│   │   ├── config/
│   │   │   └── passport.js       # Google OAuth 2.0 strategy configuration
│   │   ├── middleware/
│   │   │   └── authMiddleware.js # JWT verification middleware
│   │   ├── routes/
│   │   │   ├── auth.js           # OAuth callback, token refresh, logout, profile
│   │   │   └── interview.js      # AI generation, atomic grading, paginated history
│   │   └── server.js             # Express app setup, rate limiting, CORS whitelist
│   ├── .env.example              # Backend environment variables template
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Navigation bar & auth change listener
│   │   │   └── TopLoader.jsx     # Navigation progress indicator
│   │   ├── pages/
│   │   │   ├── Landing.jsx       # Hero landing page & Google OAuth trigger
│   │   │   ├── Dashboard.jsx     # Candidate performance charts & history
│   │   │   ├── Interview.jsx     # Interview configuration & resume uploader
│   │   │   ├── Session.jsx       # Proctored room, vision HUD, timer, sandbox
│   │   │   └── Result.jsx        # Detailed report card & PDF export
│   │   ├── utils/
│   │   │   └── visionProctor.js  # TensorFlow.js COCO-SSD detection engine
│   │   ├── api.js                # Custom Axios instance with silent token refresh
│   │   ├── App.jsx               # Client-side routes
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── tests/
│   └── test_interview_api.py     # System & security characterization test suite
├── img/                          # High-resolution architectural diagrams
├── docker-compose.yml            # Container orchestration specification
└── README.md                     # Platform documentation
```

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js** (v18 or higher) and **npm**
- **PostgreSQL** database (or free [Neon Serverless PostgreSQL](https://neon.tech/))
- **Google Cloud Console OAuth 2.0 Credentials** ([Google Cloud Console](https://console.cloud.google.com/apis/credentials))
- **Google Gemini API Key** ([Google AI Studio](https://aistudio.google.com/app/apikey))

---

### Step 1: Clone Repository
```bash
git clone https://github.com/BhaveshYadavIITBHU/AI_Mock_Interview.git
cd AI_Mock_Interview
```

---

### Step 2: Backend Configuration

1. Navigate to the backend directory and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create `.env` from template:
   ```env
   DATABASE_URL="postgresql://username:password@ep-host.neon.tech/neondb?sslmode=require"
   GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
   GOOGLE_CLIENT_SECRET="your-client-secret"
   GOOGLE_CALLBACK_URL="http://localhost:5000/api/auth/google/callback"
   FRONTEND_URL="http://localhost:5173"
   JWT_SECRET="your-jwt-secret-key"
   JWT_REFRESH_SECRET="your-jwt-refresh-secret-key"
   GEMINI_API_KEY="your-gemini-api-key"
   PORT=5000
   ```

3. Push schema to database and generate Prisma Client:
   ```bash
   npx prisma db push
   npx prisma generate
   ```

4. Start backend server:
   ```bash
   npm run dev
   ```
   *Backend runs on `http://localhost:5000`.*

---

### Step 3: Frontend Configuration

1. In a separate terminal, navigate to `frontend`:
   ```bash
   cd frontend
   npm install
   ```

2. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *Frontend web app runs on `http://127.0.0.1:5173/`.*

---

### Step 4: Run Tests
```bash
pytest tests/test_interview_api.py -v
```

---

## 👨‍💻 Author

**Bhavesh Yadav**  
*Indian Institute of Technology (BHU), Varanasi*  
- **GitHub:** [@BhaveshYadavIITBHU](https://github.com/BhaveshYadavIITBHU)
- **Project:** [AI_Mock_Interview](https://github.com/BhaveshYadavIITBHU/AI_Mock_Interview.git)
