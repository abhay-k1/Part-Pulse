# DownBot Project Architecture & Coding Standards

> **Document Purpose**
> 1. Record the verified architecture, folder structure, coding conventions, implementation patterns, design decisions, and inconsistencies of the **DownBot** repository.
> 2. Provide a reusable, stack-agnostic blueprint ([My Standard Project Development Blueprint](#my-standard-project-development-blueprint)) for starting future software projects.
>
> **Analysis Date:** 2026-12-16 | **Repository HEAD:** `483235f` (`main`, 17 commits) | **Scope:** Read-only static inspection of source code, configs, tests, docs, and Git history. No application files were modified.

### Evidence Classification Legend

Every architectural claim, pattern, and rule in this document belongs to one of three explicit categories:

| Tag | Meaning |
| --- | --- |
| **`[Observed]`** | Directly verified in source files, configuration files, tests, documentation, or Git history in this repository. |
| **`[Inferred]`** | Reasonable engineering interpretation derived from code structure, without explicit written confirmation of historical intent. |
| **`[Recommended]`** | Proposed standard or improvement for future projects (or to resolve an observed inconsistency). Not guaranteed to be enforced in DownBot today. |

### Verification Scope Notes

- `backend/.env` exists locally (ignored by `.gitignore`) and was **intentionally not read** to avoid exposing secrets.
- `backend/.env.example` exists locally (also ignored by `.gitignore`) and was read for variable names and safe default/placeholder values only.
- `docs/Evidence/*.png` (14 binary screenshots) were inventoried by filename via `git ls-files`; their pixel contents were not inspected.
- `package-lock.json` was not read line-by-line.
- Automated tests, ESLint, Docker builds, and live external integrations (MongoDB Atlas, Cohere, Groq, Pinecone, Tavily MCP, OpenClaw, n8n) were **not executed** during this documentation pass. Any test pass/fail counts cited below are explicitly attributed to `docs/TEST_CASES.md` and `AI_USAGE_LOG.md` alongside static verification of the test and source files.

---

## Table of Contents

1. [Repository-Wide Analysis Summary](#1-repository-wide-analysis-summary)
2. [Overall Software Architecture](#2-overall-software-architecture)
3. [Complete Folder and File Structure](#3-complete-folder-and-file-structure)
4. [Frontend Architecture and Coding Conventions](#4-frontend-architecture-and-coding-conventions)
5. [Backend Architecture and Coding Conventions](#5-backend-architecture-and-coding-conventions)
6. [Module-by-Module Technical Documentation](#6-module-by-module-technical-documentation)
7. [Database Architecture](#7-database-architecture)
8. [API Design Standards](#8-api-design-standards)
9. [AI and External Service Architecture](#9-ai-and-external-service-architecture)
10. [Coding Style and Development Rules](#10-coding-style-and-development-rules)
11. [Testing and Quality Standards](#11-testing-and-quality-standards)
12. [Docker and Deployment Architecture](#12-docker-and-deployment-architecture)
13. [Git and Project Management Conventions](#13-git-and-project-management-conventions)
14. [Architecture Decisions and Reasoning (ADRs)](#14-architecture-decisions-and-reasoning-adrs)
15. [Observed Inconsistencies, Gaps, and Documentation Drift](#15-observed-inconsistencies-gaps-and-documentation-drift)
16. [My Standard Project Development Blueprint](#my-standard-project-development-blueprint)

---

## 1. Repository-Wide Analysis Summary

**`[Observed]`** DownBot is a full-stack, multi-model AI chat and research assistant monorepo using **npm workspaces** (`backend`, `frontend`) on **Node.js `>=22.22.0`** with plain JavaScript ES modules (`"type": "module"`).

| Layer | Technologies Observed in `package.json` |
| --- | --- |
| **Root Workspace** | npm workspaces (`["backend", "frontend"]`), `concurrently`, ESLint 9 (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`), plus hoisted LangChain packages (`@langchain/cohere`, `@langchain/core`, `@langchain/langgraph`, `@langchain/mcp-adapters`, `@langchain/openai`) |
| **Frontend (`@downbot/frontend`)** | React `19.2.7`, Vite `7.2.2`, Redux Toolkit `2.9.2`, React Redux `9.2.0`, React Router `8.5.1`, Tailwind CSS `4.1.17` (`@tailwindcss/vite`), Axios `1.13.2`, `react-markdown` `10.1.0`, `remark-gfm` `4.0.1`, `lucide-react` `0.468.0`, `@fontsource/inter`, `@fontsource/plus-jakarta-sans` |
| **Backend (`@downbot/backend`)** | Express `5.1.0`, Mongoose `8.19.1`, `jsonwebtoken` `9.0.2`, `bcryptjs` `3.0.2`, `cookie-parser` `1.4.7`, `dotenv` `17.2.3`, `express-rate-limit` `8.2.1`, `express-validator` `7.3.0`, `morgan` `1.10.1`, `multer` `2.5.0`, `pdf-parse` `2.4.5`, `zod` `4.6.7`, `langchain` `1.6.7`, `@langchain/cohere`, `@langchain/groq`, `@langchain/openai`, `@langchain/textsplitters`, `@pinecone-database/pinecone`, `cohere-ai` |
| **Testing** | Backend: `node --test --test-concurrency=1`, `supertest`, `mongodb-memory-server`. Frontend: Vitest `4.0.9`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `axios-mock-adapter` |
| **Containerization & CI** | Docker (`node:22-alpine`, `nginx:alpine`), Docker Compose, `.github/workflows/ci.yml` |
| **Cloud Deployment** | Vercel (`vercel.json` SPA + `/api/:path*` rewrite) → Render (`trust proxy = 1` Express API) → MongoDB Atlas (as documented in `README.md`, `AI_USAGE_LOG.md`, and `docs/TEST_CASES.md`) |

**Key functional domains verified in code:**
1. **Authentication & Sessions** — registration, login, rotating HTTP-only refresh cookie (`7d`), in-memory access JWT (`15m`), protected profile, logout.
2. **Conversations & Streaming AI Chat** — SSE streaming via LangChain `createAgent`, Cohere compatibility LLM (`command-a-plus-05-2026`), Groq structured title generation (`qwen/qwen3.8-27b`), MongoDB conversation/message persistence, and long-term user memory tools (`getUserContext`, `setUserContext`).
3. **Knowledge Hub (RAG)** — PDF upload (`multer` in-memory, 10 MB limit), page-level extraction (`pdf-parse`), chunking (`RecursiveCharacterTextSplitter`), Cohere embeddings (`embed-v5.0-fast`), per-user Pinecone vector indexing/deletion, REST search endpoint, and `searchKnowledgeBase` agent tool.
4. **External Web Research** — lazy-initialized Tavily MCP web search tools (`@langchain/mcp-adapters`) and local loopback OpenClaw deep browser research (`openClawResearch`).
5. **Automated Report Delivery** — one-click n8n webhook delivery of the latest completed assistant message to a registered or custom email, returning a Google Doc link (`documentUrl`).

**Note on LangSmith:** Only commit message `0346faa` (`LangSmith Integration`) and screenshot `docs/Evidence/LangSmith-Logs.png` reference LangSmith. **`[Observed]`** There is no explicit LangSmith SDK import or `LANGSMITH_*`/`LANGCHAIN_TRACING_V2` variable in `backend/src/config/env.js`. **`[Inferred]`** If tracing is active in dev/prod, it relies on LangChain's built-in environment variable auto-detection.

---

## 2. Overall Software Architecture

### 2.1 Architecture Pattern

**`[Observed]`** DownBot follows a **Client–Server Architecture** with a **Single-Page Application (SPA)** frontend communicating over **same-origin relative HTTP paths (`/api/v1/*`)** to a **layered Express REST + SSE backend**. There is **no CORS middleware or `cors` package** anywhere in the backend; all environments proxy `/api` to the backend so the browser perceives a single origin.

### 2.2 Responsibilities & Separation of Concerns

| Tier | Responsibilities | What It Does NOT Do |
| --- | --- | --- |
| **Browser / React SPA** (`frontend/`) | Render UI, manage ephemeral Redux state (including in-memory access token), perform UX validation, parse SSE streams, track upload progress, coordinate single-flight token refresh/retry, enforce route guards (`GuestRoute`, `ProtectedRoute`). | Store tokens in `localStorage`/`sessionStorage`, call third-party AI/vector/n8n APIs directly, connect to MongoDB, hold secrets. |
| **Proxy Layer** (Vite / Nginx / Vercel) | Forward `/api/*` requests to the backend API and serve `index.html` for SPA client-side routes. | Authenticate users, execute business logic, rewrite API paths away from `/api/v1/*`. |
| **Express API** (`backend/`) | Validate environment and inputs, enforce JWT auth and rate limits, stream SSE chat replies, execute LangChain agent tools, parse PDFs, coordinate external AI/RAG/research/n8n APIs, enforce per-user data ownership, normalize errors. | Render HTML, serve frontend static assets, run background job queues/workers. |
| **Data & Vector Stores** | MongoDB stores structured application entities (`users`, `conversations`, `messages`, `documents`, `contexts`). Pinecone stores dense PDF chunk vectors isolated by `user_<userId>` namespace. | MongoDB does not store raw PDF binaries or vector embeddings; Pinecone does not store document registry status or user records. |
| **External Services** | Cohere (chat LLM + embeddings), Groq (conversation titles), Tavily MCP (web search tools), OpenClaw Gateway (local loopback browser research), n8n webhook (Google Doc creation & email delivery). | None of these talk directly to the browser; all are invoked server-side. |

### 2.3 High-Level System Architecture

```mermaid
flowchart LR
  Browser["Browser (React 19 SPA)"]

  subgraph Proxies["Same-Origin Entry Points (No CORS)"]
    Vite["Dev: Vite Proxy (:5173 -> :5001)"]
    Nginx["Docker: Nginx (:80 -> backend:5001)"]
    Vercel["Prod: Vercel Rewrite (/api/:path*)"]
  end

  API["Express 5 API (backend/src/app.js)"]

  subgraph Stores["Persistence"]
    Mongo["MongoDB / Atlas"]
    Pinecone["Pinecone Vector Index"]
  end

  subgraph External["AI & Automation Services"]
    CohereLLM["Cohere Chat API (command-a-plus-05-2026)"]
    Groq["Groq API (qwen/qwen3.8-27b)"]
    CohereEmbed["Cohere Embeddings (embed-v5.0-fast)"]
    Tavily["Tavily MCP Server"]
    OpenClaw["OpenClaw Gateway (127.0.0.1/localhost:18789)"]
    N8N["n8n Webhook (Docs + Email)"]
  end

  Browser --> Vite
  Browser --> Nginx
  Browser --> Vercel
  Vite --> API
  Nginx --> API
  Vercel -->|"Render (trust proxy = 1)"| API

  API --> Mongo
  API --> Pinecone
  API --> CohereLLM
  API --> Groq
  API --> CohereEmbed
  API --> Tavily
  API --> OpenClaw
  API --> N8N
```

### 2.4 Request–Response Lifecycle

**`[Observed]`** Every HTTP request enters `backend/src/app.js` and flows through the global middleware pipeline before entering a feature router:

```mermaid
flowchart LR
  Req["HTTP Request"] --> Proxy["trust proxy = 1"]
  Proxy --> Body["express.json / urlencoded (16kb limit)"]
  Body --> Cookie["cookieParser()"]
  Cookie --> Log["morgan (combined/dev, skipped in test)"]
  Log --> Mount["/api/v1 (index.routes.js)"]
  Mount --> Feature["Feature Router (auth | conversation | knowledge)"]
  Feature --> MW["Route Middleware (rateLimit, requireAuth, uploadPdf, validators, validate)"]
  MW --> Ctrl["Controller (asyncHandler or Express 5 native)"]
  Ctrl --> Svc["Services (ai, rag, research, n8n)"]
  Ctrl --> DAO["DAO Layer (Mongoose queries)"]
  Svc --> DAO
  DAO --> DB["MongoDB"]
  Ctrl --> Out["JSON Envelope or SSE Stream"]
  MW -.->|"AppError / thrown error"| Err["errorHandler"]
  Ctrl -.->|"rejected promise / next(err)"| Err
  Mount -.->|"unmatched route"| NF["notFound (404 AppError)"]
  NF -.-> Err
```

### 2.5 Authentication & Refresh Token Rotation Flow

**`[Observed]`** Access tokens (`15m`) are kept **only in Redux memory**. Refresh tokens (`7d`) travel in an `HttpOnly`, `SameSite=Strict`, `Path=/api/v1/auth` cookie (`Secure` when `NODE_ENV === 'production'`). Each user holds **one active refresh token** in MongoDB (`User.refreshToken`), replaced atomically on rotation.

```mermaid
sequenceDiagram
  participant UI as React SPA
  participant AuthAPI as auth.api.js / Feature API
  participant Server as Express /api/v1/auth
  participant DB as MongoDB (users)

  Note over UI,Server: App Boot (initializeSession)
  UI->>AuthAPI: refresh() on mount
  AuthAPI->>Server: POST /api/v1/auth/refresh (Cookie: refreshToken)
  Server->>Server: verifyRefreshToken()
  Server->>DB: findUserByIdWithRefreshToken(id)
  Server->>DB: findOneAndUpdate({_id, refreshToken: old}, {refreshToken: new})
  DB-->>Server: Updated User (or null on replay)
  alt Valid & not replayed
    Server-->>AuthAPI: 200 + Set-Cookie(new) + {user, accessToken}
    AuthAPI-->>UI: Redux sessionReceived() -> status: authenticated
  else Missing / Invalid / Replayed
    Server-->>AuthAPI: 401 {success: false, ...}
    AuthAPI-->>UI: Redux sessionCleared() -> Redirect to /login
  end

  Note over UI,Server: Concurrent 401 Recovery (Single-Flight)
  UI->>AuthAPI: Parallel protected calls with expired accessToken
  AuthAPI->>Server: Bearer (expired access token)
  Server-->>AuthAPI: 401
  AuthAPI->>Server: Single POST /api/v1/auth/refresh (shared refreshPromise)
  Server-->>AuthAPI: 200 + new accessToken + rotated cookie
  AuthAPI->>Server: Retry original requests once (_authRetry = true)
  Server-->>AuthAPI: 200 response
```

### 2.6 AI Chat & SSE Streaming Lifecycle

**`[Observed]`** `POST /api/v1/conversation` streams assistant output using **Server-Sent Events (`text/event-stream`)** over a `POST` request (read via `fetch` `ReadableStream` on the frontend, not `EventSource`, because `EventSource` only supports `GET` and cannot attach `Authorization` headers).

```mermaid
sequenceDiagram
  participant UI as Composer / ChatPage
  participant Hook as sendMessage thunk
  participant API as conversation.api.js
  participant Ctrl as conversation.controller.js
  participant Title as ai-tittle.service.js (Groq)
  participant DB as MongoDB
  participant MCP as Tavily MCP (lazy)
  participant Agent as LangChain createAgent (Cohere)
  participant Tools as Tools (Memory / RAG / OpenClaw / Tavily)

  UI->>Hook: dispatch(sendMessage(text))
  Hook->>UI: Optimistic userMessageSent (status: pending)
  Hook->>API: POST /api/v1/conversation (Accept: text/event-stream)
  API->>Ctrl: Authenticated request (validated)

  alt New conversation (no conversation ID)
    Ctrl->>Title: generateTitle(content)
    Title-->>Ctrl: { title } (or fallback)
    Ctrl->>DB: createConversation({ user, title })
  else Existing conversation
    Ctrl->>DB: findConversationByIdAndUser(id, userId)
  end

  Ctrl->>DB: findMessagesByConversation(conversation.id)
  Ctrl->>DB: createMessage(role: 'user')
  Ctrl->>MCP: await getMcpTools() (cached; [] on error)
  Ctrl->>Agent: agent.stream(messages, { streamMode: 'messages', signal, configurable: { userId } })

  Ctrl-->>API: SSE Headers + data: { conversationId, title }
  API-->>UI: onConversation() -> conversationStarted()

  loop For each AIMessageChunk
    Agent-->>Tools: Invoke tool(s) as needed
    Tools-->>Agent: Tool result string
    Agent-->>Ctrl: AIMessageChunk delta
    Ctrl-->>API: data: { chunk: text }
    API-->>UI: onToken() -> aiTokenReceived() (status: streaming)
  end

  Ctrl-->>API: res.end()
  Ctrl->>DB: createMessage(role: 'assistant', content: fullText)
  API-->>Hook: Stream closed
  Hook->>UI: aiMessageCompleted() (commits to messages, clears aiLatestMessage)
```

> **`[Observed]` Ordering note:** `res.end()` is called **before** `await createMessage({ role: 'assistant', ... })` in `conversation.controller.js:207-215`. See [Section 15](#15-observed-inconsistencies-gaps-and-documentation-drift).

### 2.7 Knowledge Hub (RAG) Ingestion & Retrieval Flow

```mermaid
flowchart TD
  subgraph Ingestion["Upload Pipeline (POST /api/v1/knowledge/upload)"]
    U1["PdfUploader.jsx (client check: PDF & <= 10 MB)"] --> U2["axios.post multipart/form-data (upload progress)"]
    U2 --> U3["uploadPdf middleware (Multer memoryStorage, MIME + .pdf, 10 MB)"]
    U3 --> U4["createDocument(status: 'processing', pineconeNamespace: 'user_userId')"]
    U4 --> U5["pdf.service.js: PDFParse + RecursiveCharacterTextSplitter (1000 / 200)"]
    U5 --> U6["embedding.service.js: Cohere embedDocuments (batch 96, inputType: search_document)"]
    U6 --> U7["pinecone.service.js: upsert into namespace user_userId (batch 100)"]
    U7 --> U8["updateDocument(status: 'ready', pageCount, chunkCount)"]
    U7 -.->|"error after upsertAttempted"| C1["Best-effort deleteDocumentVectors()"]
    C1 -.-> C2["updateDocument(status: 'failed', errorMessage)"]
    U5 -.->|"error"| C2
    U6 -.->|"error"| C2
  end

  subgraph Retrieval["Search Pipeline (REST /search or searchKnowledgeBase tool)"]
    R1["Query (+ optional documentIds)"] --> R2["If documentIds given: findReadyDocumentsByIdsAndUser()"]
    R2 --> R3["embedding.service.js: Cohere embedQuery (inputType: search_query)"]
    R3 --> R4["pinecone.service.js: query namespace user_userId (+ documentId $in filter)"]
    R4 --> R5["Formatted chunks with filename, pageNumber, score, content"]
  end
```

### 2.8 Error Propagation Strategy

**`[Observed]`**
- **Backend HTTP routes:** Operational errors are thrown as `new AppError(statusCode, message, errors)` and caught by centralized `errorHandler` (`backend/src/middleware/error.middleware.js`), which maps Mongoose `11000`, `CastError`, JWT errors, malformed JSON (`entity.parse.failed`), and oversized bodies (`entity.too.large`) into `{ success: false, message, errors }` (adding `stack` when `NODE_ENV !== 'production'`). Unknown errors are logged via `console.error` and return a generic `500` message.
- **Backend AI Agent Tools:** Tools catch/handle errors internally and return **plain-text safe guidance strings** to the LLM instead of crashing the stream or leaking secrets (e.g., `searchKnowledgeBase`, `openClawResearch`). Exception: `memory.tool.js` has no `try/catch` or null check on `getUserContext`.
- **Frontend:** Feature API modules convert Axios/Fetch failures into structured errors (`getApiError`, `ConversationApiError`, `KnowledgeApiError`), surfacing safe user-facing messages in inline `ErrorMessage` banners (`role="alert"`). Network outages on `/refresh` do **not** sign the user out; only HTTP `401` triggers `sessionCleared`.

---

## 3. Complete Folder and File Structure

### 3.1 Verified Repository Tree

**`[Observed]`** Generated from `git ls-files` and root directory inspection (excluding `node_modules/`, `.git/`, and `frontend/dist/`).

```text
DownBot/
├── .dockerignore
├── .github/
│   └── workflows/
│       └── ci.yml
├── .gitignore
├── AI_USAGE_LOG.md
├── docker-compose.yml
├── eslint.config.js
├── package.json
├── package-lock.json
├── README.md
├── vercel.json
├── docs/
│   ├── TEST_CASES.md
│   ├── PROJECT_ARCHITECTURE_AND_CODING_STANDARDS.md   # This document
│   └── Evidence/                                      # 14 verification screenshots (PNG)
│       ├── Authentication.png
│       ├── Automation-Workflow.png
│       ├── Downbot-Respose.png
│       ├── Email-Docs.png
│       ├── Email-Sent.png
│       ├── Github-Commits.png
│       ├── githubRepo.png
│       ├── KnowledgeHub.png
│       ├── LangSmith-Logs.png
│       ├── MCP-Demo.png
│       ├── n8n-Docker-Host.png
│       ├── OpenClaw-Demo.png
│       ├── Render-Backend-Deploy.png
│       └── Vercel-Frontend-Deploy.png
├── backend/
│   ├── .env                          # [local-only, gitignored — NOT inspected]
│   ├── .env.example                  # [local-only, gitignored by `.env.*`!]
│   ├── Dockerfile
│   ├── package.json
│   ├── README.md
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── env.js
│   │   ├── controller/
│   │   │   ├── auth.controller.js
│   │   │   ├── conversation.controller.js
│   │   │   └── knowledge.controller.js
│   │   ├── DAO/
│   │   │   ├── context.dao.js
│   │   │   ├── conversation.dao.js
│   │   │   ├── document.dao.js
│   │   │   ├── message.dao.js
│   │   │   └── user.dao.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   ├── error.middleware.js
│   │   │   ├── notFound.middleware.js
│   │   │   ├── upload.middleware.js
│   │   │   └── validate.middleware.js
│   │   ├── models/
│   │   │   ├── context.model.js
│   │   │   ├── conversation.model.js
│   │   │   ├── document.model.js
│   │   │   ├── message.model.js
│   │   │   └── user.model.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── conversation.routes.js
│   │   │   ├── index.routes.js
│   │   │   └── knowledge.routes.js
│   │   ├── services/
│   │   │   ├── .gitkeep              # 0-byte leftover placeholder from initial commit
│   │   │   ├── ai/
│   │   │   │   ├── ai-tittle.service.js   # Note spelling: "tittle"
│   │   │   │   ├── knowledge.tool.js
│   │   │   │   ├── main.service.js
│   │   │   │   ├── memory.tool.js
│   │   │   │   └── openclaw.tool.js
│   │   │   ├── n8n/
│   │   │   │   └── report.service.js
│   │   │   ├── rag/
│   │   │   │   ├── embedding.service.js
│   │   │   │   ├── pdf.service.js
│   │   │   │   └── pinecone.service.js
│   │   │   └── research/
│   │   │       └── openclaw.service.js
│   │   ├── types/
│   │   │   ├── api.js
│   │   │   ├── conversation.js
│   │   │   └── user.js
│   │   ├── utils/
│   │   │   ├── apiResponse.js
│   │   │   ├── AppError.js
│   │   │   ├── asyncHandler.js
│   │   │   └── jwt.js
│   │   └── validators/
│   │       ├── auth.validator.js
│   │       ├── conversation.validator.js
│   │       └── knowledge.validator.js
│   └── test/
│       ├── auth.test.js
│       ├── conversation.dao.test.js
│       ├── knowledge.integration.test.js
│       ├── knowledge.tool.test.js
│       ├── message.dao.test.js
│       ├── n8n.report.service.test.js
│       └── openclaw.tool.test.js
└── frontend/
    ├── Dockerfile
    ├── index.html
    ├── nginx.conf
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── main.jsx
        ├── styles.css
        ├── app/
        │   ├── NotFoundPage.jsx
        │   ├── routes.jsx
        │   └── store.js
        ├── test/
        │   └── setup.js
        └── features/
            ├── auth/
            │   ├── API/
            │   │   ├── auth.api.js
            │   │   └── auth.api.test.js
            │   ├── Hooks/
            │   │   ├── session.js
            │   │   ├── useAuth.js
            │   │   └── useAuthForm.js
            │   ├── State/
            │   │   └── auth.slice.js
            │   └── UI/
            │       ├── auth.test.jsx
            │       ├── components/
            │       │   ├── AuthLayout.jsx
            │       │   ├── Brand.jsx
            │       │   ├── Feedback.jsx
            │       │   ├── FormField.jsx
            │       │   ├── PageShell.jsx
            │       │   └── SessionGate.jsx
            │       └── pages/
            │           ├── AccountPage.jsx
            │           ├── LoginPage.jsx
            │           └── RegisterPage.jsx
            ├── conversation/
            │   ├── API/
            │   │   ├── conversation.api.js
            │   │   └── conversation.api.test.js
            │   ├── Hooks/
            │   │   ├── client.js
            │   │   └── useConversation.js
            │   ├── State/
            │   │   └── conversation.slice.js
            │   └── UI/
            │       ├── chat.test.jsx
            │       ├── components/
            │       │   ├── ChatHeader.jsx
            │       │   ├── Composer.jsx
            │       │   ├── ConversationSidebar.jsx
            │       │   ├── MarkdownMessage.jsx
            │       │   ├── MessageThread.jsx
            │       │   └── SendReportModal.jsx
            │       └── pages/
            │           └── ChatPage.jsx
            └── knowledge/
                ├── API/
                │   └── knowledge.api.js
                ├── Hooks/
                │   ├── client.js
                │   └── useKnowledge.js
                ├── State/
                │   └── knowledge.slice.js
                └── UI/
                    ├── components/
                    │   ├── DocumentList.jsx
                    │   └── PdfUploader.jsx
                    └── pages/
                        └── KnowledgePage.jsx
```

### 3.2 Root-Level Files & Directories

| Path | Contains / Purpose | Depends On / Used By | Belongs Here | Does NOT Belong Here |
| --- | --- | --- | --- | --- |
| `package.json` | Monorepo workspace manifest, root scripts (`dev`, `build`, `start`, `lint`, `test`), ESLint devDeps, and (anomalously) several `@langchain/*` runtime deps | npm workspaces, CI, `backend/Dockerfile`, `frontend/Dockerfile` | Workspace config, shared dev tooling scripts | Runtime deps exclusively used by one workspace (`@langchain/*` should live in `backend/package.json`) |
| `package-lock.json` | Locked dependency tree for reproducible `npm ci` | CI, Docker builds, local installs | Lockfile only | Manual edits |
| `eslint.config.js` | ESLint 9 flat config for Node (`**/*.{js,jsx}`) and browser (`frontend/src/**/*.{js,jsx}`) | `npm run lint`, CI | Repo-wide lint rules | Build/runtime logic |
| `docker-compose.yml` | Local container orchestration for `backend` (`:5001`) and `frontend` (`:80`) | Developers running Docker locally | Multi-service local container wiring | Secrets or hardcoded cloud URLs |
| `.dockerignore` | Excludes `node_modules`, `.git`, `.env*`, `dist`, `build`, logs from Docker build context | `docker build`, Compose | Build-context hygiene | Source code |
| `.gitignore` | Ignores `node_modules/`, `.env`, `.env.*`, `dist/`, `build/` | Git | Generated artifacts and secret files | Broad wildcard `.env.*` without `!.env.example` negation |
| `vercel.json` | Production `/api/:path*` proxy rewrite to Render and `/(.*)` SPA fallback to `/index.html` | Vercel hosting | Hosting routing rules | Application logic or secrets |
| `.github/workflows/ci.yml` | CI pipeline on `push`/`pull_request` to `main` | GitHub Actions | Automated lint, test, build, Docker build checks | Real credentials |
| `README.md`, `AI_USAGE_LOG.md`, `docs/` | Project overview, AI audit trail, test case catalog, PNG evidence snapshots, and this blueprint | Developers, reviewers | Documentation & static assets | Secrets, private data, runnable code |

### 3.3 Backend Directories & Files (`backend/`)

| Path | Contains / Responsibility | Depends On / Used By | Belongs Here | Does NOT Belong Here |
| --- | --- | --- | --- | --- |
| `backend/Dockerfile`, `backend/package.json`, `backend/README.md` | Backend production container (`node:22-alpine`), manifest/scripts, API docs | Docker Compose, CI, npm workspaces | Backend runtime/packaging config | Frontend build artifacts, `.env` files |
| `backend/src/app.js` | Express instance, middleware wiring, `/api/v1` mount, `notFound`, `errorHandler` (exported without listening for Supertest) | Imported by `server.js` and `backend/test/auth.test.js` | App composition & HTTP middleware | `app.listen()`, DB connections, route handler business logic |
| `backend/src/server.js` | Process entry point: `connectDB()`, `app.listen()`, `SIGINT`/`SIGTERM` graceful shutdown | `npm start`, `npm run dev`, `Dockerfile` | Lifecycle bootstrap & shutdown | Route definitions, request logic |
| `backend/src/config/` (`env.js`, `db.js`) | Startup env validation into frozen `env` object; Mongoose `connectDB()`/`disconnectDB()` + index initialization | Imported across app, controllers, services, middleware, utils | Process configuration & connection lifecycle | Hardcoded secrets, request handlers |
| `backend/src/routes/` (`index.routes.js`, `*.routes.js`) | Route registration, HTTP method binding, middleware ordering (`rateLimit`, `requireAuth`, `uploadPdf`, validators, `validate`, `asyncHandler`) | Mounted by `app.js` | Thin route declarations & route-level middleware | Business logic, direct Mongoose queries |
| `backend/src/controller/` (`*.controller.js`) | Request/response orchestration, SSE streaming, LangGraph agent setup & lazy MCP cache, ownership checks, DTO formatting, report concurrency lock | Called by `routes/`, imports `DAO/`, `services/`, `utils/` | HTTP orchestration, status codes, response shaping | Raw Mongoose schema definitions, low-level HTTP client code |
| `backend/src/DAO/` (`*.dao.js`) | Encapsulated Mongoose CRUD queries (`.create`, `.findOne`, `.findOneAndUpdate`, `.findOneAndDelete`, `.select`, `.sort`) | Called by `controller/`, `middleware/auth.middleware.js`, `services/ai/` | Single-collection data access functions | HTTP `req`/`res`, `AppError` formatting, external API calls |
| `backend/src/models/` (`*.model.js`) | Mongoose schemas, enums (`DOCUMENT_STATUSES`, `MESSAGE_ROLES`), indexes, password hash hook & `comparePassword` method | Imported by `DAO/` (and `types/` via JSDoc) | Schema definition, DB constraints, indexes | Route/controller logic, external HTTP calls |
| `backend/src/middleware/` | Express middleware: JWT guard (`auth`), `express-validator` adapters (`validate`), Multer PDF handler (`upload`), `notFound`, `errorHandler` | Used by `app.js` and `routes/` | Cross-cutting request/response pipeline hooks | Feature-specific DB mutations |
| `backend/src/validators/` | `express-validator` chains for auth, conversation/report, and knowledge search/params | Imported by `routes/` | Declarative input sanitization & validation rules | DB calls, response serialization |
| `backend/src/services/ai/` | LLM client (`main.service.js`), title generator (`ai-tittle.service.js`), LangChain tools (`memory.tool.js`, `knowledge.tool.js`, `openclaw.tool.js`) | Imported by `controller/conversation.controller.js` | LLM adapters, structured prompts, agent tool factories | Express `req`/`res` handling |
| `backend/src/services/rag/` | PDF parsing & chunking (`pdf.service.js`), Cohere embeddings (`embedding.service.js`), Pinecone CRUD (`pinecone.service.js`) | Imported by `knowledge.controller.js` and `knowledge.tool.js` | Reusable document-processing & vector-store logic | Express `req`/`res`, MongoDB `Document` writes |
| `backend/src/services/research/` | Local OpenClaw Gateway HTTP client (`openclaw.service.js`) | Imported by `services/ai/openclaw.tool.js` | Stateless external research client | Tool prompt wording, Express coupling |
| `backend/src/services/n8n/` | n8n webhook client (`report.service.js`) | Imported by `controller/conversation.controller.js` | External workflow webhook invocation | User lookup, conversation ownership checks |
| `backend/src/types/` | JSDoc `@typedef` contracts (`api.js`, `user.js`, `conversation.js`) | Referenced via `import(...)` JSDoc annotations | Shared type contracts (zero runtime code) | Executable logic |
| `backend/src/utils/` | Shared primitives: `AppError`, `sendSuccess`, `asyncHandler`, `jwt` helpers | Used across backend layers | Generic stateless helpers | Domain/feature-specific business logic |
| `backend/test/` | 7 integration/unit test files using `node --test` | `npm test -w backend`, CI | Automated backend tests | Production code or real secrets |

### 3.4 Frontend Directories & Files (`frontend/`)

| Path | Contains / Responsibility | Depends On / Used By | Belongs Here | Does NOT Belong Here |
| --- | --- | --- | --- | --- |
| `frontend/Dockerfile`, `nginx.conf`, `vite.config.js`, `index.html`, `public/favicon.svg` | Multi-stage build to Nginx, `/api` proxy, Vite dev proxy & Vitest config, HTML shell with color-scheme meta, adaptive SVG favicon | Vite, Nginx, Docker, Vitest | Build/host/dev tooling and static public assets | React source code, secrets |
| `frontend/src/main.jsx` | Bootstraps session (`initializeSession()`), loads `@fontsource` weights and `styles.css`, creates browser router, mounts Redux `Provider` | Entry point referenced by `index.html` | App bootstrap only | Business logic or UI components |
| `frontend/src/styles.css` | Tailwind v4 import, `@theme` design tokens, dark-mode overrides, base/component layers, `.markdown` styles | Imported by `main.jsx` | Global tokens, base styles, reusable utility classes | Inline styles or page-specific hacks |
| `frontend/src/app/` (`store.js`, `routes.jsx`, `NotFoundPage.jsx`) | Global Redux store wiring 3 feature slices, declarative route tree with guards, 404 page | Imported by `main.jsx` and UI tests | App-wide composition (store, routes, global fallback) | Feature business logic |
| `frontend/src/test/setup.js` | Imports `@testing-library/jest-dom/vitest` and runs `afterEach(cleanup)` | `vite.config.js` `test.setupFiles` | Global test setup | Feature-specific mocks |
| `frontend/src/features/<feature>/API/` | Transport clients (`auth.api.js`, `conversation.api.js`, `knowledge.api.js`), DTO normalizers, SSE parser, error classes, API unit tests | Called by `Hooks/` only | HTTP calls, 401 refresh/retry wiring, error normalization | Redux store imports, JSX |
| `frontend/src/features/<feature>/State/` | Redux Toolkit slices (`auth.slice.js`, `conversation.slice.js`, `knowledge.slice.js`) and selectors | Registered in `app/store.js`, read/dispatched by `Hooks/` (and some UI components) | Serializable client state, reducers, narrow selectors | `fetch`/`axios` calls, side effects |
| `frontend/src/features/<feature>/Hooks/` | Client singletons (`session.js`, `client.js`), Redux thunks, React hooks orchestrating API + State + local UI state | Connects `API/` & `State/` to `UI/` | Side effects, request dedup, abort control, form validation | Raw JSX |
| `frontend/src/features/<feature>/UI/pages/` | Route-level page components (`LoginPage`, `RegisterPage`, `AccountPage`, `ChatPage`, `KnowledgePage`) | Rendered by `app/routes.jsx` | Page composition & layout | Direct `fetch`/`axios` calls |
| `frontend/src/features/<feature>/UI/components/` | Feature UI components (plus `auth/UI/components/{Brand,Feedback,PageShell}.jsx` currently reused across features) | Used by pages and sibling components | Focused presentational/interactive components | Direct HTTP requests |

---

## 4. Frontend Architecture and Coding Conventions

### 4.1 Component Organization & Four-Layer Feature Architecture

**`[Observed]`** Each domain (`auth`, `conversation`, `knowledge`) uses the same four capitalized folders: `API/`, `State/`, `Hooks/`, `UI/` (split into `pages/` and `components/`).

**Documented rule vs. observed reality:**
- `87dd9dc:README.md` and `README.md:82` state: *"UI components never call Axios/fetch or dispatch Redux actions directly. Hooks connect API and State. The API layer receives session callbacks rather than importing the store."*
- **`[Observed]`** **Strictly followed for `API/`:** None of `auth.api.js`, `conversation.api.js`, or `knowledge.api.js` import the Redux store; all use factory functions (`createAuthApi`, `createConversationApi`, `createKnowledgeApi`) taking `{ getAccessToken, onSession/refresh, onExpired }`.
- **`[Observed]`** **Strictly followed for HTTP:** Zero UI components call `axios` or `fetch`.
- **`[Observed]`** **Relaxed for Redux in `conversation/UI/`:** `ChatHeader.jsx`, `Composer.jsx`, `ConversationSidebar.jsx`, and `MessageThread.jsx` import `useSelector`/`useDispatch` directly and dispatch `conversationSelected`, `newConversationOpened`, or the `sendMessage` thunk — while `auth/UI/` and `knowledge/UI/` go exclusively through custom hooks (`useAuth`, `useAuthForm`, `useAccount`, `useSignOut`, `useKnowledgeHub`).

### 4.2 Pages & Layouts

- **`PageShell.jsx`** (located inside `features/auth/UI/components/`): shared outer shell with skip-to-content link, `Brand` header + optional `headerAction`, centered `<main id="main">`, and footer. Reused by `AuthLayout`, `AccountPage`, `KnowledgePage`, and `NotFoundPage`.
- **`AuthLayout.jsx`**: two-column split layout (`lg:grid-cols-[1.08fr_1fr]`) with decorative sage editorial panel (`ConversationArtwork`) hidden below `lg`.
- **`ChatPage.jsx`**: full-viewport workspace (`h-dvh overflow-hidden`) with collapsible drawer `ConversationSidebar` on mobile (`lg:static`) and stacked `ChatHeader` + scrollable `MessageThread` + pinned `Composer`.

### 4.3 Routing Architecture

**`[Observed]`** Uses **React Router v8** (`react-router` / `react-router/dom`) with `createBrowserRouter(routes)` in `main.jsx` and declarative route objects in `frontend/src/app/routes.jsx`:
- Root layout `<SessionGate />` blocks rendering while `auth.status === 'checking'` (spinner) or `'error'` (retry button) so protected routes never flash before cookie-based session recovery completes.
- `/` redirects to `/chat` (`replace`).
- `<GuestRoute />` wraps `/login` and `/register`, redirecting authenticated users to `/chat`.
- `<ProtectedRoute />` wraps `/chat`, `/knowledge`, and `/account`, redirecting unauthenticated users to `/login`.
- `*` renders `<NotFoundPage />`.

### 4.4 State Management & Performance Patterns

**`[Observed]`** Redux Toolkit (`configureStore` with `devTools: import.meta.env.DEV`) holds 3 slices:
- **`auth`**: `{ user, accessToken, status: 'checking' | 'authenticated' | 'anonymous' | 'error', sessionError }`.
- **`conversation`**: `{ conversation: [], currentConversation, messages: {}, aiLatestMessage: null }`.
  - Uses sentinel `NEW_CONVERSATION_KEY = '__new__'` to store messages before the server assigns a `conversationId`, seamlessly migrating them in `conversationStarted`.
  - Keeps streaming text isolated in `aiLatestMessage` so only `StreamingMessage` re-renders per token — committed `MessageBubble` items stay memoized via `React.memo`.
  - Uses `prepare` with `nanoid()` in `userMessageSent` for pure reducers with optimistic local IDs.
  - Uses narrow selector functions (`selectIsCurrent(id)`, `selectCurrentTitle`, `selectCanSend`, etc.).
- **`knowledge`**: `{ documents, status, error, uploading, uploadProgress, uploadPhase, uploadError, deletingIds }`.
- **Cross-slice logout cleanup:** Both `conversation.slice.js` and `knowledge.slice.js` subscribe to `auth`'s `sessionCleared` via `extraReducers` to reset to `initialState`, preventing cross-account data leaks on sign-out.
- **No React Context** is used anywhere in `frontend/src/`; Redux handles global state and hooks encapsulate local state.

### 4.5 Hooks & Side-Effect Orchestration

**`[Observed]`**
- **Module-level request deduplication:** `session.js` (`initialization`), `useConversation.js` (`listRequest`, `messageRequests` Map, `activeStream` AbortController), and `useKnowledge.js` (`listRequest`) prevent duplicate network calls (including React 19 `StrictMode` double-effects).
- **Stale-session response guards:** Thunks capture `userId = currentUserId(getState)` before async calls and discard responses if the signed-in user changed before resolution.
- **Double-submit prevention:** `useSendReport` pairs React state (`status === 'sending'`) with a synchronous `inFlightRef` guard.
- **Auto-cleanup on unmount:** `ChatPage` calls `useEffect(() => cancelActiveStream, [])` to abort active streams when navigating away or signing out.
- **Sticky auto-scroll:** `StreamingMessage` uses `useLayoutEffect` to scroll down only when the user is within `STICK_THRESHOLD = 160` px of the bottom.
- **Local UI state kept local:** sidebar drawer (`ChatPage`), modal open/close (`MessageThread`), input draft & textarea auto-resize (`Composer`), drag-and-drop & file errors (`PdfUploader`), form fields & password toggle (`useAuthForm`).

### 4.6 API Communication Layer

**`[Observed]`** Three different HTTP transport combinations coexist:
1. **`auth.api.js`**: Dual Axios instances (`client` for public/refresh/logout, `protectedClient` with Bearer interceptor + 401 retry interceptor). Single-flight `refreshPromise`; `logout()` awaits any in-flight `refreshPromise` before posting `/logout` to avoid resurrecting a revoked session.
2. **`conversation.api.js`**: Native `fetch` (required to read `response.body.getReader()` for SSE chunks across network boundaries via `readServerSentEvents` async generator). Implements its own 401 single-flight retry wrapper and `65000` ms `AbortController` timeout on `sendReport` (5 s above backend's 60 s default).
3. **`knowledge.api.js`**: Uses **native `fetch`** for `list()` and `remove()`, and **`axios.post`** for `uploadWithRetry()` specifically to support `onUploadProgress` percentage callbacks. Duplicates `refreshOrExpire` / `request` / `toApiError` logic from `conversation.api.js`.

All feature APIs normalize MongoDB `_id` → `id` (string), attach `credentials: 'include'` / `withCredentials: true`, and map API error envelopes (`{ success: false, message, errors }`) to typed/structured error objects.

### 4.7 Authentication Handling

- Access JWT lives strictly in Redux memory (`store.getState().auth.accessToken`). Zero reads/writes to `localStorage` or `sessionStorage`.
- `initializeSession()` runs once before `ReactDOM.createRoot(...).render()` to restore a session via the `HttpOnly` cookie on page reload.
- Note: `auth.api.js` keeps `refreshPromise` private inside `createAuthApi`; both `conversation` and `knowledge` delegate refresh calls through `authApi.refresh()` so all three features share a single refresh flight per tab!

### 4.8 Reusable Components & Helper Functions

- **Cross-feature UI primitives** (currently housed in `features/auth/UI/components/`): `Brand`, `ErrorMessage`, `Spinner`, `PageShell`.
- **Feature-local primitives:** `FormField`, `AuthLayout`, `SessionGate`, `MarkdownMessage`, `MessageBubble`, `SendReportModal`, `PdfUploader`, `DocumentList`.
- **No global `src/utils/` folder exists**; small pure helpers stay colocated next to their sole caller (e.g., `formatBytes` in `DocumentList.jsx`, `byNewest` in `conversation.slice.js`, `chunkText` in `conversation.api.js`, `EMAIL_PATTERN` in `SendReportModal.jsx`).

### 4.9 CSS & Styling Conventions

**`[Observed]`**
- **Tailwind CSS v4** (`@import "tailwindcss";`) configured via `@theme` CSS custom properties in `frontend/src/styles.css` — no `tailwind.config.js`.
- **Semantic color & font tokens:** `--color-canvas`, `--color-surface`, `--color-ink`, `--color-muted`, `--color-forest`, `--color-sage`, `--color-line`, `--color-error*`, `--color-field*`, `--font-sans` (`Inter`), `--font-display` (`Plus Jakarta Sans`), self-hosted via `@fontsource/*`.
- **Automatic OS dark mode:** `@media (prefers-color-scheme: dark)` overrides `:root` custom properties; there is no manual theme toggle.
- **Reusable component classes** in `@layer components`: `.eyebrow`, `.form-input`, `.button-primary`, `.button-secondary`, `.text-link`, and `.markdown*` (including `.markdown-streaming` blinking caret).
- **Reduced motion & accessibility:** `motion-reduce:animate-none` / `motion-reduce:transition-none`, `:focus-visible` outline ring, `min-h-11` / `size-11` (44 px) touch targets, `sr-only` labels/legends, skip links, `role="alert"` for errors, `role="status"` for loading/notices, `role="dialog" aria-modal="true"` on `SendReportModal`, `aria-current="page"` on active conversation.

### 4.10 Form Handling & Validation

**`[Observed]`** No form library (e.g., React Hook Form / Formik) is used. Forms use controlled `useState`, `<form noValidate>` (custom accessible feedback instead of browser popups), `<fieldset disabled={pending}>` to lock controls during submission, client-side validation mirroring server rules (`useAuthForm` validates 2–50 char name, email regex, 8+ char password with letter+number and ≤72 UTF-8 bytes via `TextEncoder`), and field-level error binding (`aria-invalid`, `aria-describedby`). Note: `PdfUploader.jsx` uses `OR` (`type === 'application/pdf' || name.endsWith('.pdf')`) while backend `upload.middleware.js` requires `AND` (both MIME and extension).

### 4.11 Loading, Error, and Empty States

| Feature | Loading State | Error State | Empty State |
| --- | --- | --- | --- |
| **Session Boot** | `Spinner` + "Finding your space..." (`role="status"`) | Heading + `ErrorMessage` + "Retry connection" | Redirects to `/login` |
| **Conversation List** | `Spinner` + "Loading conversations..." | Alert box + `Try again` button | "No conversations yet. Say hello to start one." |
| **Message Thread** | `Spinner` + "Loading messages..." / bouncing dots while `pending` | `ErrorMessage` + `Try again` (load) or inline alert (stream) | Sparkles icon + "What's on your mind?" |
| **Report Modal** | `Spinner` + "Sending report..." (modal locked) | `ErrorMessage` (validation, server, 504 timeout guidance) | Defaults to registered email radio |
| **Knowledge Hub** | `Spinner` + "Loading your documents..." / progress bar + `processing` phase | `ErrorMessage` + `Try again` (when `status === 'error'`), upload error banner, per-row `errorMessage` | "Your Knowledge Hub is empty" |

### 4.12 Naming, Imports & JSX Patterns

- **Files:** Components/pages `PascalCase.jsx`; hooks `useCamelCase.js`; slices `<feature>.slice.js`; APIs `<feature>.api.js`; client singletons `client.js` / `session.js`; feature folders `API/`, `State/`, `Hooks/`, `UI/` (uppercase/PascalCase!).
- **Exports:** Named exports everywhere except Redux slice reducers (`export default ...reducer`).
- **Import order (mostly consistent):** React / Redux / Router → third-party packages (`lucide-react`, `axios`) → relative cross-feature imports → feature hooks/API → feature state → sibling UI components. All relative ESM imports include explicit `.js`/`.jsx` extensions.
- **Quotes:** Mostly single quotes in `auth/`, `knowledge/UI`, `styles.css`, `conversation/State|Hooks|UI`; **double quotes** in `conversation.api.js` and `knowledge.api.js`.
- **JSX patterns:** Function declarations for components (wrapped in `memo(function Name(...) { ... })` for perf-sensitive components), `MarkdownMessage` deliberately omits `rehype-raw` so raw HTML / `<script>` tags from AI output cannot execute, and external links always carry `target="_blank" rel="noopener noreferrer"`.

---

## 5. Backend Architecture and Coding Conventions

### 5.1 Layered Express 5 Architecture

**`[Observed]`** The backend uses plain JavaScript ESM (`"type": "module"`) adapted from a TypeScript `backend-boilerplate` skill (confirmed in `87dd9dc:README.md`).

```text
routes/ -> middleware/ + validators/ -> controller/ -> [services/] -> DAO/ -> models/
                                             |
                                      config/, utils/, types/
```

| Layer | Responsibility & Actual Implementation Notes |
| --- | --- |
| **Routes** (`src/routes/`) | `index.routes.js` mounts `/auth` (with `Cache-Control: no-store` middleware), `/conversation`, and `/knowledge` under `/api/v1`. Individual route files compose `credentialsLimiter`, `requireAuth`, `uploadPdf`, `express-validator` chains, `validate`/`validateLogin`, and controllers. |
| **Validators** (`src/validators/`) | Pure `express-validator` arrays using `.bail()` to stop on first rule failure per field. Email normalization disables Gmail dot/subaddress stripping (`gmail_remove_dots: false, gmail_remove_subaddress: false`). |
| **Middleware** (`src/middleware/`) | `auth.middleware.js` (`requireAuth`) checks `Bearer` header, verifies HS256 access JWT (`audience: 'downbot:access'`), and loads the user via `findUserById` (so deleted users are rejected immediately). `validate.middleware.js` returns `422` with `{ field, message }[]` or collapses login validation failures to generic `401 Invalid credentials`. `upload.middleware.js` parses a single `file` field into RAM (`memoryStorage`), enforcing MIME + `.pdf` + 10 MB limit and converting Multer errors to `AppError`. `notFound` throws `404`. `errorHandler` formats all errors into the shared JSON envelope. |
| **Controllers** (`src/controller/`) | Coordinate DAOs, services, status codes, DTO allowlists (`toPublicUser`, `formatDocument`), ownership checks, SSE streaming, and in-memory report delivery locking (`inFlightReportDeliveries`). `knowledge.controller.js` uses a **dependency-injection factory** (`createKnowledgeController(deps)`) for testability; `auth.controller.js` and `conversation.controller.js` import dependencies directly. |
| **Services** (`src/services/`) | Added after the initial boilerplate commit for external integrations and AI logic: `ai/` (LLM clients & LangChain tools), `rag/` (PDF parsing, embeddings, Pinecone), `research/` (OpenClaw HTTP client), `n8n/` (webhook HTTP client). `knowledge.tool.js`, `openclaw.tool.js`, `openclaw.service.js`, and `report.service.js` accept injected dependencies (`fetchImpl`, `runResearch`, etc.) for unit testing. |
| **DAO** (`src/DAO/`) | Only layer importing Mongoose models. Scopes resource queries by owner (`findConversationByIdAndUser`, `findDocumentByIdAndUser`, `updateDocumentByIdAndUser`, `deleteDocumentByIdAndUser`, `findReadyDocumentsByIdsAndUser`). Atomic compare-and-swap rotation in `user.dao.js:updateRefreshToken`. |
| **Models** (`src/models/`) | 5 Mongoose schemas with explicit field constraints, `select: false` on sensitive fields (`password`, `refreshToken`), compound indexes, and `timestamps`. |
| **Config** (`src/config/`) | `env.js` imports `dotenv/config`, validates required/typed env vars at import time (fail-fast), and exports `Object.freeze({...})`. `db.js` connects with `serverSelectionTimeoutMS: 10000` and awaits `model.init()` across all registered models. |
| **Utils & Types** (`src/utils/`, `src/types/`) | `AppError` (operational error with `statusCode`, `errors`, `isOperational`), `sendSuccess`, `asyncHandler`, `jwt` (`issueTokens`, `verifyAccessToken`, `verifyRefreshToken`), and JSDoc `@typedef` files (`api.js`, `user.js`, `conversation.js`). |

### 5.2 Logging

**`[Observed]`** No structured logger (e.g., Pino/Winston) is installed.
- HTTP request logging: `morgan('combined')` in production, `morgan('dev')` in dev, skipped when `NODE_ENV === 'test'`.
- Application logging: `console.info` (startup), `console.warn` (Tavily MCP unavailable), `console.error` (unhandled errors, shutdown errors, title fallback, cleanup error, OpenClaw raw `errorBody` — see Section 15).

### 5.3 Async/Await & Error-Forwarding Conventions

- **`[Observed]`** Every `auth.routes.js` and `knowledge.routes.js` handler and `handleSendReport` in `conversation.routes.js` is wrapped in `asyncHandler(...)` (including synchronous `me`, which is harmless).
- **`[Observed]`** `handleMessage`, `getAllConversations`, and `getMessagesByConversation` in `conversation.routes.js` are **not** wrapped in `asyncHandler(...)`; they rely on **Express 5's native rejected-promise forwarding**.
- **`[Observed]`** `node --watch --env-file=.env src/server.js` (`dev`) and `node --env-file=.env src/server.js` (`start`) pass `--env-file=.env` while `env.js` *also* imports `dotenv/config` (note: in Docker, `Dockerfile` runs `node src/server.js` without `--env-file`, relying on container env vars + `dotenv/config`).

### 5.4 Naming & File Organization

- Backend folders are mostly lowercase (`config/`, `controller/`, `middleware/`, `models/`, `routes/`, `services/`, `types/`, `utils/`, `validators/`, `test/`), except **`DAO/`** (uppercase) and **`controller/`** (singular while `routes/`, `models/`, `services/`, `validators/`, `types/`, `utils/` are plural).
- Files follow `<domain>.<layer>.js` (`auth.controller.js`, `document.dao.js`, `knowledge.routes.js`), with minor inconsistencies: `AppError.js` (PascalCase class file), `ai-tittle.service.js` (kebab-case + typo `"tittle"`), `main.service.js` (generic name).
- Quotes: single quotes in boilerplate/RAG/n8n files, double quotes in `conversation.controller.js`, `openclaw.*`, `memory.tool.js`, `knowledge.tool.js`, `env.js`, `context.*`, `index.routes.js`.

---

## 6. Module-by-Module Technical Documentation

### 6.1 Core Platform & Configuration

- **Purpose:** Bootstrap Express, validate configuration, connect to MongoDB, handle cross-cutting errors, and manage graceful shutdown.
- **Locations:** `backend/src/{app,server}.js`, `config/{db,env}.js`, `middleware/{notFound,error}.middleware.js`, `utils/{AppError,apiResponse,asyncHandler}.js`, `types/api.js`, `frontend/src/{main.jsx,styles.css,app/*}`.
- **Key Responsibilities:** `trust proxy = 1`, `x-powered-by` disabled, `16kb` JSON/urlencoded limits, cookie parsing, Morgan logging, `/api/v1` mounting, fail-fast env freeze, `model.init()` index readiness, `SIGINT`/`SIGTERM` 10 s forced-exit shutdown.
- **Internal / External Deps:** `express`, `cookie-parser`, `morgan`, `dotenv`, `mongoose`.
- **Testing:** `auth.test.js` indirectly tests `404`, malformed JSON (`400`), oversized payload (`413`), and failure envelope via `app.js`.

### 6.2 Authentication & Session Management

- **Purpose:** Account creation, login, session persistence via rotating refresh cookies, short-lived Bearer access JWTs, profile lookup, and logout.
- **Locations:**
  - Backend: `routes/auth.routes.js`, `controller/auth.controller.js`, `validators/auth.validator.js`, `middleware/auth.middleware.js`, `middleware/validate.middleware.js`, `DAO/user.dao.js`, `models/user.model.js`, `utils/jwt.js`, `types/user.js`.
  - Frontend: `features/auth/{API,State,Hooks,UI}/**`.
- **Internal Deps:** `config/env.js`, `utils/AppError.js`, `utils/apiResponse.js`, `utils/asyncHandler.js`.
- **External Deps:** `bcryptjs` (10 rounds + `dummyHash` timing equalization), `jsonwebtoken` (HS256, `issuer: 'downbot'`, distinct audiences `'downbot:access'` / `'downbot:refresh'`, `randomUUID()` `jti`), `express-rate-limit` (30 failed attempts / 15 min, `skipSuccessfulRequests: true`), `express-validator`, `axios`, `react-redux`, `react-router`.
- **API Endpoints:** `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `GET /me` under `/api/v1/auth` (`Cache-Control: no-store`).
- **DB Model:** `User` (`users`).
- **Key Decisions:** Single active session per user; atomic compare-and-swap rotation prevents concurrent/replayed token use; login collapses validation & wrong-password/missing-user failures to identical `401 Invalid credentials`; password capped at 72 UTF-8 bytes to prevent bcrypt silent truncation; access token never persisted to browser storage.
- **Error Handling:** `credentialsLimiter` → `429`; registration invalid → `422` field errors; duplicate email → `409`; invalid login / expired / forged / wrong-audience JWT → `401`; network outage on client refresh does not log user out.
- **Testing:** `backend/test/auth.test.js` (10 tests incl. concurrent refresh race & replay); `frontend/src/features/auth/API/auth.api.test.js` (6 tests); `frontend/src/features/auth/UI/auth.test.jsx` (6 tests).

### 6.3 Conversations, Streaming AI Chat & User Memory

- **Purpose:** Persist user conversations/messages, generate concise conversation titles, run LangChain tool-calling agent with SSE streaming, and store long-term user memory facts.
- **Locations:**
  - Backend: `routes/conversation.routes.js`, `controller/conversation.controller.js`, `validators/conversation.validator.js`, `DAO/{conversation,message,context}.dao.js`, `models/{conversation,message,context}.model.js`, `services/ai/{main.service,ai-tittle.service,memory.tool}.js`, `types/conversation.js`.
  - Frontend: `features/conversation/{API,State,Hooks,UI}/**` (excluding `SendReportModal.jsx`).
- **External Deps:** `langchain` (`createAgent`, `AIMessageChunk`, `HumanMessage`, `AIMessage`, `SystemMessage`, `tool`), `@langchain/openai` (against Cohere compatibility endpoint), `@langchain/groq`, `zod`, `react-markdown`, `remark-gfm`.
- **API Endpoints:** `POST /api/v1/conversation` (SSE), `GET /api/v1/conversation`, `GET /api/v1/conversation/messages/:conversationId`.
- **DB Models:** `Conversation`, `Message`, `Context`.
- **Key Decisions:**
  - Only `user` and `assistant` messages are replayed into agent context and returned to the UI (frontend also filters out `tool` role).
  - `extractTextFromAIMessageChunk` ignores `tool_use` content parts while keeping text deltas alongside `tool_call_chunks`.
  - System prompt includes current ISO timestamp and instructions distinguishing private RAG (`searchKnowledgeBase`), web snippets (Tavily), deep research (`openClawResearch`), and memory (`getUserContext`/`setUserContext`).
  - `userId` is passed via LangChain `config.configurable.userId` (never from LLM arguments) so tools cannot spoof another user.
  - Title generation falls back to `message.trim().slice(0, 60) || 'New conversation'` if Groq fails.
- **Error Handling:** `404` on missing/unowned conversation; `422` on empty message or invalid ObjectId; client disconnect aborts LangChain stream via `AbortController`. **Gap:** post-SSE-header errors and `memory.tool.js` null context are not safely handled (see Section 15).
- **Testing:** `conversation.dao.test.js` (2 tests), `message.dao.test.js` (2 tests), `knowledge.integration.test.js` tests 6–8 (chunk extraction, persistence, memory round-trip), `conversation.api.test.js` (3 tests), `chat.test.jsx` (6 tests incl. XSS `<script>` safety).

### 6.4 Knowledge Hub & RAG (PDF Indexing & Retrieval)

- **Purpose:** Allow authenticated users to upload private PDFs, inspect indexing status, delete documents (plus vectors), and retrieve relevant passages via REST or AI tool calling.
- **Locations:**
  - Backend: `routes/knowledge.routes.js`, `controller/knowledge.controller.js`, `validators/knowledge.validator.js`, `middleware/upload.middleware.js`, `DAO/document.dao.js`, `models/document.model.js`, `services/rag/{pdf,embedding,pinecone}.service.js`, `services/ai/knowledge.tool.js`.
  - Frontend: `features/knowledge/{API,State,Hooks,UI}/**`.
- **External Deps:** `multer`, `pdf-parse` v2 (`PDFParse`, `PasswordException`, `InvalidPDFException`, `FormatError`), `@langchain/textsplitters`, `@langchain/cohere`, `@pinecone-database/pinecone`, `zod`, `axios` (upload progress).
- **API Endpoints:** `POST /upload`, `GET /`, `POST /search`, `DELETE /:documentId` under `/api/v1/knowledge`.
- **DB Model:** `Document` (`documents`), paired with Pinecone namespace `user_<userId>`.
- **Key Decisions:**
  - In-memory PDF buffering (no local disk temp files, stateless container friendly); `parser.destroy()` in `finally`.
  - Page-by-page chunking (`1000` chars / `200` overlap) preserves `pageNumber` metadata and deterministic vector IDs `${documentId}_chunk_${chunkIndex}`.
  - Filename sanitized via `path.basename` + regex before storing `filename` (while preserving `originalName` for UI display).
  - Compensating cleanup: if Pinecone upsert fails after `upsertAttempted = true`, controller attempts `deleteDocumentVectors` and marks MongoDB record `'failed'` with `errorMessage`, rethrowing the original error.
  - Strict two-layer tenant isolation: MongoDB ownership check (`findReadyDocumentsByIdsAndUser`) **and** Pinecone namespace `user_<userId>` + `documentId: { $in }` filter.
  - Dual-mode Pinecone adapter: dynamically calls `describeIndex()` once (cached promise, reset on failure) to support both document indexes (`schema.fields` → `index.documents.*`) and classic dense vector indexes (`index.upsert/query/deleteMany`).
- **Error Handling:** `400` non-PDF/empty/corrupted PDF; `413` >10 MB; `422` encrypted or image-only PDF / invalid search args; `404` unowned document delete; tool returns safe fallback strings on missing `userId`, invalid/unauthorized IDs, empty results, or provider failures without leaking API keys.
- **Testing:** `knowledge.integration.test.js` (6 tests), `knowledge.tool.test.js` (6 tests). **Gap:** zero frontend Knowledge Hub tests and zero HTTP Supertest route tests for `knowledge.routes.js`.

### 6.5 External Web Research (Tavily MCP & OpenClaw)

- **Purpose:** Supplement private Knowledge Hub data with external web search (Tavily MCP) and deep browser-based multi-page/JS-rendered research (local OpenClaw Gateway).
- **Locations:** `backend/src/controller/conversation.controller.js` (`getMcpTools`), `backend/src/services/ai/openclaw.tool.js`, `backend/src/services/research/openclaw.service.js`.
- **External Deps:** `@langchain/mcp-adapters` (`MCPAdapter`, declared in **root** `package.json`), native `fetch`, `zod`.
- **API Endpoints / Models:** Invoked as LangChain agent tools inside `POST /api/v1/conversation`. No dedicated endpoints or DB models.
- **Key Decisions:**
  - **Tavily MCP:** Lazy-initialized on first chat message (`getMcpTools()`), deduplicated via `mcpToolsPromise`, cached in `cachedMcpTools` only on success; returns `[]` on error/missing `TAVILY_URL` so server startup never fails and later requests can retry.
  - **OpenClaw:** Strictly restricted to `http://127.0.0.1:18789` or `http://localhost:18789` (no credentials, path, query, or hash) — validated in **both** `env.js` and `openclaw.service.js` to prevent SSRF. Only `query` (never `userId`) is passed to the gateway. External abort signal cancels in-flight research. Tool appends an anti-fabrication instruction on failure.
- **Error Handling / Current Issue:** Non-loopback URL, missing config, timeout, cancel, invalid JSON, non-`completed` status, and empty output all return `{ ok: false, message }`. **However**, commit `3f074a9` introduced two issues: (1) changed request payload from `model: openclaw/${resolvedAgentId}` + message array `input` to `model: 'openclaw'` + string `input` (breaking `openclaw.tool.test.js:59`); (2) logs raw `errorBody` and includes `errorBody.slice(0, 1000)` in the returned error message.
- **Testing:** `openclaw.tool.test.js` (6 tests; 5 passing, 1 failing at line 59 per `docs/TEST_CASES.md` and confirmed by static inspection). No automated test for `getMcpTools()`.

### 6.6 Automated Research Report Delivery (n8n)

- **Purpose:** Deliver the latest completed assistant response in a conversation to an n8n webhook that creates a Google Doc and emails a registered or custom recipient.
- **Locations:**
  - Backend: `routes/conversation.routes.js` (`POST /:conversationId/report`), `controller/conversation.controller.js` (`handleSendReport`), `validators/conversation.validator.js` (`sendReportValidator`), `services/n8n/report.service.js`.
  - Frontend: `features/conversation/API/conversation.api.js` (`sendReport`), `Hooks/useConversation.js` (`useSendReport`), `UI/components/{MessageThread,SendReportModal}.jsx`.
- **External Deps:** Native `fetch`, `express-validator`.
- **API Endpoint:** `POST /api/v1/conversation/:conversationId/report`.
- **DB Models:** Reads `Conversation`, `Message`, and `User` (does not persist delivery records/audit logs).
- **Key Decisions:**
  - Single-process `inFlightReportDeliveries` `Set` keyed by `${userId}:${conversationId}` prevents concurrent duplicate deliveries (`409`).
  - **No automatic retries** on HTTP failure or timeout (`502`/`504`) to prevent duplicate Google Docs or duplicate emails.
  - Sends optional `Authorization: Bearer <N8N_WEBHOOK_SECRET>` only when non-empty.
  - Validates response has `success === true` and a valid `http`/`https` `documentUrl` before returning `200`.
  - UI displays **Send Research Report** only on the latest non-empty completed `assistant` message and hides it while streaming.
- **Error Handling:** `400` no completed assistant message; `401` missing user; `404` unowned conversation; `409` already in flight; `422` invalid params/custom email; `502` webhook unreachable/non-OK/invalid JSON/missing `documentUrl`; `503` webhook URL unconfigured; `504` timeout with guidance to check email/Drive before retrying.
- **Testing:** `n8n.report.service.test.js` (6 tests); 2 UI tests in `chat.test.jsx`.

---

## 7. Database Architecture

### 7.1 Technology & Connection Strategy

**`[Observed]`** MongoDB accessed via **Mongoose `8.19.1`**.
- Connection established in `backend/src/config/db.js` **before** `app.listen()` in `server.js`, with `serverSelectionTimeoutMS: 10000`.
- `await Promise.all(Object.values(mongoose.models).map((model) => model.init()))` waits for declared indexes (including unique `User.email`) to build before accepting traffic.
- Because `server.js` imports `app.js` first, all models reachable via `routes/ -> controller/ -> DAO/ -> models/` are already registered when `connectDB()` runs.
- `disconnectDB()` runs on `SIGINT`/`SIGTERM` after `server.close()`.
- **No migrations or seed scripts** exist. Cloud hosting uses **MongoDB Atlas** (credentials injected via `MONGODB_URI`, never committed).

### 7.2 Entity–Relationship Diagram

```mermaid
erDiagram
  USER ||--o{ CONVERSATION : "owns (user)"
  CONVERSATION ||--o{ MESSAGE : "contains (conversation)"
  USER ||--o{ DOCUMENT : "uploads (user)"
  USER ||--o| CONTEXT : "has memory (user, logically 1:1)"

  USER {
    ObjectId _id PK
    String name "2..50 chars, trim"
    String email UK "unique, lowercase, trim"
    String password "bcrypt hash, select: false"
    String refreshToken "nullable plaintext JWT, select: false"
    Date createdAt
    Date updatedAt
  }

  CONVERSATION {
    ObjectId _id PK
    ObjectId user FK "ref User"
    String title "max 120, default New conversation"
    Date lastMessage "nullable (currently never updated)"
    Date createdAt
    Date lastUpdate "updatedAt alias"
  }

  MESSAGE {
    ObjectId _id PK
    ObjectId conversation FK "ref Conversation"
    String role "enum: user | assistant | tool"
    String content "required"
    Date createdAt "updatedAt disabled"
  }

  DOCUMENT {
    ObjectId _id PK
    ObjectId user FK "ref User"
    String filename "sanitized, max 255"
    String originalName "max 255"
    String mimeType "default application/pdf"
    Number size "min 1"
    Number pageCount "default 0, min 0"
    Number chunkCount "default 0, min 0"
    String status "enum: processing | ready | failed"
    String errorMessage "nullable"
    String pineconeNamespace "user_userId"
    Date createdAt
    Date updatedAt
  }

  CONTEXT {
    ObjectId _id PK
    ObjectId user FK "ref User (no unique index)"
    String context "required long-term memory text"
    Date createdAt
    Date updatedAt
  }
```

> External to MongoDB: Pinecone stores chunk vectors under namespace `user_<userId>`, referencing MongoDB `Document._id` via metadata field `documentId`.

### 7.3 Collections, Indexes & Schema Details

| Model / Collection | Key Fields & Constraints | Timestamps | Explicit Indexes | Special Hooks / Methods |
| --- | --- | --- | --- | --- |
| `User` (`users`) | `name` (2–50), `email` (unique, lowercase, trim), `password` (`select: false`), `refreshToken` (`default: null, select: false`) | `createdAt`, `updatedAt` | `email: 1` (unique) | `pre('save')` hashes modified `password` with bcrypt cost 10; `comparePassword()` |
| `Conversation` (`conversations`) | `user` (ref `User`), `title` (max 120, default `'New conversation'`), `lastMessage` (`Date \| null`) | `createdAt`, `lastUpdate` | `{ user: 1, lastMessage: -1 }` | None |
| `Message` (`messages`) | `role` (`'user' \| 'assistant' \| 'tool'`), `content`, `conversation` (ref `Conversation`) | `createdAt` only (`updatedAt: false`) | `{ conversation: 1, createdAt: 1 }` | None |
| `Document` (`documents`) | `user` (ref `User`), `filename`, `originalName`, `mimeType`, `size` (min 1), `pageCount` (min 0), `chunkCount` (min 0), `status` (`processing \| ready \| failed`), `errorMessage`, `pineconeNamespace` | `createdAt`, `updatedAt` | `{ user: 1, createdAt: -1 }` | Exports `DOCUMENT_STATUSES` frozen array |
| `Context` (`contexts`) | `context` (required string), `user` (ref `User`) | `createdAt`, `updatedAt` | **None declared** | None |

### 7.4 Referencing vs. Embedding, CRUD & Data Ownership

- **`[Observed]`** **Normalized referencing (`ObjectId` + `ref`) everywhere** — `Message` documents reference `Conversation` rather than embedding arrays, avoiding MongoDB's 16 MB document limit for long chats. Similarly, `Document` and `Conversation` reference `User`.
- **Ownership enforcement:** Every single-record or collection query in `conversation.dao.js` and `document.dao.js` requires `userId` in the filter (`{ _id, user: userId }` or `{ user: userId }`). `message.dao.js` explicitly documents via JSDoc that callers must verify conversation ownership before calling `findMessagesByConversation`.
- **Naming:** Singular PascalCase Mongoose model names (`User`, `Conversation`, `Message`, `Document`, `Context`) auto-pluralized by Mongoose into lowercase collections.

---

## 8. API Design Standards

### 8.1 Conventions

**`[Observed]`**
- **Versioning:** URI path prefix `/api/v1` mounted in `backend/src/app.js`.
- **Envelopes:**
  - Success: `{ "success": true, "message": "...", "data": { ... } }` (`sendSuccess`).
  - Failure: `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }` (`errorHandler`; includes `stack` outside production).
  - Exception: `POST /api/v1/conversation` returns an SSE stream (`text/event-stream`) emitting `data: {"conversationId":"...","title":"..."}\n\n` followed by `data: {"chunk":"..."}\n\n` frames.
- **Endpoint naming:** Singular resource names (`/conversation`, `/knowledge`) rather than plural REST nouns (`/conversations`, `/documents`), and action-style subpaths (`/upload`, `/search`, `/report`, `/messages/:conversationId`).
- **Trailing slashes:** Frontend calls `request("")` (no trailing slash) on `/api/v1/conversation` and `/api/v1/knowledge` to avoid redirect issues behind Vercel rewrites (commits `b659050`, `0a21957`).
- **Auth & caching:** `/api/v1/auth/*` sets `Cache-Control: no-store`. All non-auth routes require `Authorization: Bearer <accessToken>` via `requireAuth`.
- **Status codes observed:** `200` (OK), `201` (Created: register, PDF upload), `400` (bad JSON, CastError, non-PDF/corrupt PDF, no completed assistant reply), `401` (missing/invalid/expired auth, collapsed login errors), `404` (unknown route, missing/unowned resource), `409` (duplicate key, in-flight report delivery), `413` (JSON > 16kb, PDF > 10 MB), `422` (validation failed, encrypted/empty PDF), `429` (rate limit), `500` (unexpected server error / missing Cohere or Pinecone config), `502` (n8n unreachable/error/bad payload), `503` (n8n not configured), `504` (n8n timeout).

### 8.2 Complete API Endpoint Inventory

| Module | Method | Full Path | Auth / Limits | Validation | Primary Response |
| --- | --- | --- | --- | --- | --- |
| **Auth** | `POST` | `/api/v1/auth/register` | Public, `credentialsLimiter` (30/15m) | `registerValidator` + `validate` (`422`) | `201` `{ user, accessToken }` + cookie |
| **Auth** | `POST` | `/api/v1/auth/login` | Public, `credentialsLimiter` (30/15m) | `loginValidator` + `validateLogin` (`401`) | `200` `{ user, accessToken }` + cookie |
| **Auth** | `POST` | `/api/v1/auth/refresh` | `refreshToken` cookie | Cookie JWT + DB CAS check | `200` `{ user, accessToken }` + rotated cookie |
| **Auth** | `POST` | `/api/v1/auth/logout` | `refreshToken` cookie (optional) | Clears cookie first; verifies if present | `200` `{}` (or `401` on malformed cookie) |
| **Auth** | `GET` | `/api/v1/auth/me` | `requireAuth` | Bearer access JWT | `200` `{ user }` |
| **Conversation** | `POST` | `/api/v1/conversation` | `requireAuth` | `sendMessageValidator` (`content`, optional `conversation`) | `200` SSE `text/event-stream` |
| **Conversation** | `GET` | `/api/v1/conversation` | `requireAuth` | None | `200` `{ conversations }` |
| **Conversation** | `GET` | `/api/v1/conversation/messages/:conversationId` | `requireAuth` | Ownership check (no ObjectId param validator; relies on Mongoose `CastError` -> `400`) | `200` `{ messages }` |
| **Conversation** | `POST` | `/api/v1/conversation/:conversationId/report` | `requireAuth` | `sendReportValidator` (`conversationId`, `recipientMode`, conditional `customEmail`) | `200` `{ conversationId, topic, recipientEmail, documentUrl }` |
| **Knowledge** | `POST` | `/api/v1/knowledge/upload` | `requireAuth` | `uploadPdf` (Multer: field `file`, PDF MIME + `.pdf`, ≤10 MB) | `201` `{ document }` |
| **Knowledge** | `GET` | `/api/v1/knowledge` | `requireAuth` | None | `200` `{ documents }` |
| **Knowledge** | `POST` | `/api/v1/knowledge/search` | `requireAuth` | `searchKnowledgeValidator` (`query`, `topK` 1–20, `documentIds[]`) | `200` `{ matches }` |
| **Knowledge** | `DELETE` | `/api/v1/knowledge/:documentId` | `requireAuth` | `documentIdParamValidator` | `200` `{ documentId }` |

*(13 endpoints total. No `/health` endpoint exists.)*

---

## 9. AI and External Service Architecture

### 9.1 Provider Responsibility Matrix

**`[Observed]`** Each external AI/automation service has a distinct role — they are **not** interchangeable clones:

| Service / Tool | Module Location | Model / Endpoint | Exact Responsibility | Prompt / Config Management | Failure & Timeout Behavior |
| --- | --- | --- | --- | --- | --- |
| **Cohere Chat LLM** | `services/ai/main.service.js` | `command-a-plus-05-2026` via `ChatOpenAI` (`https://api.cohere.ai/compatibility/v1`) | Primary conversational & tool-calling agent model (`createAgent`) | System prompt inline in `conversation.controller.js`; hardcoded model name; `ChatGroq` alternative commented out | Stream aborted on client disconnect; provider errors propagate to Express |
| **Groq Title LLM** | `services/ai/ai-tittle.service.js` | `qwen/qwen3.8-27b` via `ChatGroq` | One-shot 2–3 word conversation title via `withStructuredOutput(zod)` | Inline system prompt; hardcoded model name; `max(60)` schema | Caught; falls back to `message.trim().slice(0, 60) \|\| "New conversation"` |
| **Cohere Embeddings** | `services/rag/embedding.service.js` | `env.COHERE_EMBED_MODEL` (default `embed-v5.0-fast`) via `@langchain/cohere` | Lazy singleton clients separating `search_document` (batch 96) and `search_query` | Configured via env vars | Throws `AppError(500)` if key missing; upload marks doc `'failed'`; tool returns safe message |
| **Pinecone** | `services/rag/pinecone.service.js` | `env.PINECONE_INDEX` via `@pinecone-database/pinecone` | Per-user vector storage (`user_<userId>` namespace), batch 100 upsert, filtered query/delete | Auto-detects document vs classic index via cached `describeIndex()` | Cache reset on error; compensating vector delete on partial upsert failure |
| **Tavily MCP** | `controller/conversation.controller.js` | `env.TAVILY_URL` via `MCPAdapter` | External web search snippets for the agent | Discovered dynamically via `adapter.listTools()` with Bearer `TAVILY_API_KEY` | Lazy init, promise dedup, cached on success; logs warning and returns `[]` on failure |
| **OpenClaw Gateway** | `services/research/openclaw.service.js` + `services/ai/openclaw.tool.js` | `http://127.0.0.1\|localhost:18789/v1/responses` | Deep browser-based multi-page / JS-rendered research (local-only) | `x-openclaw-agent-id` header (`main` default), `OPENCLAW_TIMEOUT_MS` (`90000`) | Strict loopback validator, abort forwarding, timeout `AbortController`, anti-fabrication tool suffix |
| **n8n Webhook** | `services/n8n/report.service.js` | `env.N8N_WEBHOOK_URL` | Creates Google Doc & emails report; returns `documentUrl` | JSON payload `{ topic, recipientEmail, userName, researchContent }`, optional Bearer `N8N_WEBHOOK_SECRET`, `N8N_TIMEOUT_MS` (`60000`) | **Zero retries**; throws `503` unconfigured, `502` error/bad response, `504` timeout |
| **LangSmith** | *(No explicit source code)* | N/A | Evidenced only by commit `0346faa` and `docs/Evidence/LangSmith-Logs.png` | Implicit LangChain env vars (not in `env.js`) | N/A |

### 9.2 Environment Variable Reference (Names & Safe Defaults Only)

| Category | Variable Name | Required at Startup (`env.js`) | Default / Validation |
| --- | --- | --- | --- |
| Core | `NODE_ENV` | No | `development` (`development \| test \| production`) |
| Core | `PORT` | No | `5001` (integer 1–65535) |
| Database | `MONGODB_URI` | **Yes** | Must match `/^mongodb(\+srv)?:\/\/\S+$/` |
| Auth | `ACCESS_TOKEN_SECRET` | **Yes** | ≥ 32 chars, must differ from refresh secret |
| Auth | `REFRESH_TOKEN_SECRET` | **Yes** | ≥ 32 chars, must differ from access secret |
| AI | `GROQ_API_KEY` | **Yes** | Non-empty (used by title service) |
| AI / RAG | `COHERE_API_KEY` | No *(gap — used by chat & embeddings!)* | Checked lazily in `embedding.service.js`, not in `env.js` |
| AI / RAG | `COHERE_EMBED_MODEL` | No | `embed-v5.0-fast` |
| RAG | `PINECONE_API_KEY`, `PINECONE_INDEX` | No | Checked lazily in `pinecone.service.js` |
| MCP | `TAVILY_URL`, `TAVILY_API_KEY` | No | Checked lazily in `getMcpTools()` |
| OpenClaw | `OPENCLAW_GATEWAY_URL`, `OPENCLAW_GATEWAY_TOKEN` | No | URL strictly `http://127.0.0.1:18789` or `http://localhost:18789` |
| OpenClaw | `OPENCLAW_AGENT_ID`, `OPENCLAW_TIMEOUT_MS` | No | `main`, `90000` |
| n8n | `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET`, `N8N_TIMEOUT_MS` | No | `http`/`https` only; `60000` (`report.service.js` fallback `30000`; `.env.example` sets local `http://localhost:5678/webhook/research-report-delivery`) |

---

## 10. Coding Style and Development Rules

Extracted directly from DownBot's observed patterns. Each rule specifies whether it is **Mandatory** or **Recommended** for future work.

| # | Area | Level | Rule & Basis in DownBot |
| --- | --- | --- | --- |
| 1 | **File naming** | **Mandatory** | Backend: `<domain>.<layer>.js` (e.g., `auth.controller.js`, `document.dao.js`). Frontend: `PascalCase.jsx` for components/pages, `useCamelCase.js` for hooks, `<feature>.<role>.js` for API/slice files. *Avoid observed drifts:* `ai-tittle.service.js` (typo), `AppError.js` vs `apiResponse.js`. |
| 2 | **Folder naming** | **Mandatory** | Pick one casing convention per project and apply it everywhere. DownBot uses lowercase plural backend folders (`routes/`, `models/`, `services/`, `validators/`, `utils/`, `types/`) but drifts on `controller/` (singular) and `DAO/` (uppercase), and uses `API/`, `State/`, `Hooks/`, `UI/` on the frontend. |
| 3 | **Function & variable naming** | **Mandatory** | `camelCase` for functions/variables, `PascalCase` for React components/classes/models, `UPPER_SNAKE_CASE` for module constants (`MAX_PDF_SIZE_BYTES`, `STICK_THRESHOLD`, `COHERE_BATCH_SIZE`, `NEW_CONVERSATION_KEY`), `use*` prefix for hooks, `select*` prefix for selectors, `find*/create*/update*/delete*` for DAO functions. |
| 4 | **Component structure** | **Recommended** | Keep components focused and declarative; wrap list items / expensive leaves in `React.memo` with narrow `useSelector` selectors (as in `ConversationItem`, `ChatHeader`, `MessageBubble`, `MarkdownMessage`). |
| 5 | **Function size & responsibility** | **Recommended** | Prefer cohesive functions under ~50 lines. *Observed exception:* `conversation.controller.js` (`342` lines) mixes MCP caching, chunk parsing, SSE streaming, agent prompting, and report delivery; split into smaller modules in future projects. |
| 6 | **Single Responsibility Principle (SRP)** | **Mandatory** | Separate routing, validation, HTTP orchestration, external service calls, and DB access into distinct files. Every DAO handles one collection; every RAG service handles one step (PDF, embedding, vector DB). |
| 7 | **Separation of concerns** | **Mandatory** | Frontend `API/` modules must never import the Redux store; UI components must never call `fetch`/`axios`. Backend services must never touch `req`/`res` (only `AppError` or plain result objects). |
| 8 | **DRY & avoiding duplicate logic** | **Mandatory** | Centralize shared helpers instead of copying across features. *Observed violation:* `conversation.api.js` and `knowledge.api.js` duplicate `toApiError`, `refreshOrExpire`, and `request`; extract a shared HTTP client helper. |
| 9 | **Reusability** | **Recommended** | Move shared UI primitives (`Brand`, `Feedback`, `PageShell`) out of `features/auth/` into a top-level `shared/` or `components/` folder once used by ≥2 features. |
| 10 | **Import ordering** | **Recommended** | Consistent groups with explicit `.js`/`.jsx` extensions: (1) Node built-ins / React, (2) third-party libs, (3) config/utils/shared, (4) domain services/DAOs/hooks/state, (5) relative siblings. |
| 11 | **Error handling** | **Mandatory** | Throw `AppError(statusCode, safeMessage, errors)` for operational HTTP errors; map all failures through one centralized `errorHandler`. Never leak stack traces in production or secrets/raw upstream bodies in client/tool messages. |
| 12 | **Async/await usage** | **Mandatory** | Use `async`/`await` consistently; always clean up resources (`finally { await parser.destroy(); }`, `clearTimeout(timeoutHandle)`, `signal?.removeEventListener(...)`, `reader.releaseLock()`). Explicitly wrap Express handlers with `asyncHandler` or standardize on Express 5 native forwarding — do not mix styles. |
| 13 | **Input validation** | **Mandatory** | Validate on both client (UX) and server (security). Use `.bail()` chains in `express-validator`, validate path `ObjectId`s, constrain file MIME + extension + size, and re-check ownership in the DB query even after validation passes. |
| 14 | **Comments & documentation** | **Recommended** | Use JSDoc (`@param`, `@returns`, `@throws`, `@typedef`) on shared utilities, DAOs, services, and contracts — especially in plain JS repos. Write comments explaining **why** (e.g., *"Wait for pending rotation before sending logout"*), not **what**. Remove commented-out dead code (`conversation.controller.js:71-89`, `main.service.js:9-15`). |
| 15 | **Logging** | **Recommended** | Use request logging (`morgan`) skipped during tests, and log sanitized operational errors only. Never log tokens, cookies, API keys, or unredacted upstream payloads (`openclaw.service.js:131-134` logs raw `errorBody`). |
| 16 | **Environment variables** | **Mandatory** | Validate all required startup env vars at boot inside one module and export a frozen object (`Object.freeze`). Include **every** variable needed for core functionality (e.g., `COHERE_API_KEY` is currently missing from `required`). Never read `process.env` ad-hoc outside `config/env.js`. |
| 17 | **Security practices** | **Mandatory** | Keep access tokens in memory only; use `HttpOnly`, `SameSite=Strict`, `Secure` (prod) cookies for refresh tokens; use distinct ≥32-char secrets with distinct `issuer`/`audience`/`jti`; bcrypt cost ≥10 + ≤72-byte check; timing-equalized invalid login; rate-limit credentials; disable `x-powered-by`; bound body size; enforce strict SSRF allowlists (as OpenClaw does); sanitize filenames with `path.basename`; disable raw HTML in Markdown rendering; add `rel="noopener noreferrer"` on external links; reset all feature slices on logout. |
| 18 | **Code readability** | **Mandatory** | Standardize quote style (`single` vs `double`) and formatting with Prettier/ESLint rules across the entire repo (DownBot currently mixes quotes between files). |
| 19 | **Avoiding unnecessary abstractions** | **Recommended** | Keep helpers simple and colocated (`formatBytes`, `byNewest`) until reused. Don't add extra layers (e.g., a redundant manager class) when a plain function or factory suffices. |
| 20 | **Avoiding oversized files/components** | **Recommended** | Split backend controllers or frontend components when they handle multiple independent concerns (e.g., `SendReportModal.jsx` 224 lines is acceptable for one modal, while `conversation.controller.js` 342 lines bundles chat streaming, MCP discovery, and report delivery). |

**Observed Code Pattern — Dependency Injection Factory (`backend/src/services/ai/openclaw.tool.js:9-24`):**
```js
export function createOpenClawResearchTool({ runResearch = runOpenClawResearch } = {}) {
  return tool(
    async ({ query }, config) => {
      const result = await runResearch({ query, signal: config?.signal });
      if (!result.ok) {
        return `${result.message} Do not fabricate or guess research results; inform the user that deep browser research could not be completed.`;
      }
      return result.text;
    },
    { name: "openClawResearch", description: "...", schema: z.object({ query: z.string().min(1) }) },
  );
}
```
*Why this pattern works well:* production exports the default instance (`export const openClawResearch = createOpenClawResearchTool()`), while tests inject lightweight stubs without monkey-patching globals or hitting external networks.

**Observed Code Pattern — Public DTO Allowlist (`backend/src/controller/auth.controller.js:24-26`):**
```js
function toPublicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email, createdAt: user.createdAt };
}
```
*Why:* explicitly allowlists returned fields rather than relying solely on Mongoose `select: false` or `delete obj.password`.

**Observed Code Pattern — Narrow Selector & Cross-Slice Reset (`frontend/src/features/conversation/State/conversation.slice.js:85-88,101`):**
```js
extraReducers: (builder) => {
  builder.addCase(sessionCleared, () => initialState);
},
// ...
export const selectIsCurrent = (id) => (state) => state.conversation.currentConversation === id;
```

---

## 11. Testing and Quality Standards

### 11.1 Test Framework & Organization

| Side | Runner & Libraries | Command | Location Pattern | Files / Tests |
| --- | --- | --- | --- | --- |
| **Backend** | `node --test --test-concurrency=1`, `supertest`, `mongodb-memory-server` | `npm test -w backend` | `backend/test/*.test.js` (centralized) | **7 files, 38 tests** |
| **Frontend** | Vitest 4, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `axios-mock-adapter` | `npm test -w frontend` | Colocated `*.test.{js,jsx}` next to source | **4 files, 21 tests** |

*(Total verified test definitions: 59. Per `docs/TEST_CASES.md` and `AI_USAGE_LOG.md`, frontend was 21/21 passing and backend was 37/38 passing due to the `openclaw.tool.test.js:59` mismatch; tests were not re-executed in this analysis.)*

**Exact Test Suite Inventory:**
- Backend: `auth.test.js` (10), `conversation.dao.test.js` (2), `message.dao.test.js` (2), `knowledge.integration.test.js` (6), `knowledge.tool.test.js` (6), `n8n.report.service.test.js` (6), `openclaw.tool.test.js` (6).
- Frontend: `auth.api.test.js` (6), `auth.test.jsx` (6), `conversation.api.test.js` (3), `chat.test.jsx` (6).

### 11.2 Mocking, Data Setup & Naming Patterns

- **Backend mocking:** Real in-memory MongoDB (`MongoMemoryServer`) for auth/DAO/knowledge tests; dependency injection (`createKnowledgeController`, `createSearchKnowledgeBaseTool`, `createOpenClawResearchTool`, `fetchImpl` param on `deliverResearchReport`/`runOpenClawResearch`) for external services. No live LLM/Pinecone/n8n/OpenClaw calls.
- **Backend env setup:** Tests assign `process.env.*` with `randomBytes(48)` secrets inside `before()` **before dynamically importing** `app.js`/`db.js`/`env.js`.
- **Sequential execution:** `--test-concurrency=1` prevents concurrent `MongoMemoryServer` port/memory contention.
- **Frontend mocking:** `axios-mock-adapter` for dual Axios instances; `vi.fn()` `fetchImpl` with `ReadableStream` for chunk-split SSE parsing; `vi.mock()` on `Hooks/session.js` and `Hooks/client.js`; `createMemoryRouter(routes, { initialEntries })` for full route-guard testing; `execArgv: ['--no-experimental-webstorage']` in `vite.config.js` so `jsdom` owns `localStorage`/`sessionStorage` on Node 25+.
- **Naming:** Behavior-focused sentences (`'only one concurrent rotation may consume a refresh token'`, `'parses SSE events split across network chunks'`).

### 11.3 Notable Testing Gaps `[Observed]`

1. `backend/test/openclaw.tool.test.js:59-62` asserts `model: 'openclaw/research'` and array `input`, while `openclaw.service.js:122-123` (modified in `3f074a9`) sends `model: 'openclaw'` and string `input`.
2. Zero automated tests for `frontend/src/features/knowledge/`.
3. Zero Supertest HTTP route tests for `conversation.routes.js` (empty message `422`, ownership `404`, SSE endpoint, report `409`/`422`) or `knowledge.routes.js` (Multer MIME `400`, >10 MB `413`, search validator `422`).
4. Zero dedicated unit test for `getMcpTools()` lazy init and fallback.
5. `auth.test.jsx` and `chat.test.jsx` omit the `knowledge` reducer from their mock stores.

### 11.4 Linting, Build & CI/CD

- **ESLint 9 (`eslint.config.js`):** Checks `**/*.{js,jsx}` with `js.configs.recommended`, React Hooks rules, React Refresh warn rule, and `no-unused-vars: ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }]`. **Side effect:** `^[A-Z_]` masks unused PascalCase imports such as `ChatGroq`, `ChatCohere`, and `CohereClientV2` in `backend/src/services/ai/main.service.js`!
- **Build:** `npm run build` runs `vite build` producing `frontend/dist`.
- **GitHub Actions (`.github/workflows/ci.yml`):** Triggers on `push` and `pull_request` to `main` on `ubuntu-latest`, Node 22 with npm cache: `npm ci` → `npm run lint` → `npm test -w backend` (with dummy CI env vars) → `npm test -w frontend` → `npm run build` → `docker build` for `backend` and `frontend`. **Note:** No deployment job is configured in GitHub Actions; remote run status was not inspected.

### 11.5 Reusable Testing & Quality Checklist `[Recommended]`

- [ ] Unit tests cover pure helpers, parsers, validators, and state reducers.
- [ ] Integration tests cover auth flows, race conditions (refresh rotation), ownership isolation, and error envelopes against an isolated in-memory/test DB.
- [ ] HTTP route tests verify validation (`422`), auth (`401`), file limits (`400`/`413`), and rate limits (`429`) for **every** router.
- [ ] External API adapters are injected and tested for success, HTTP error, malformed JSON, timeout, cancellation, and secret non-leakage.
- [ ] Frontend tests cover every feature's API client, loading/error/empty states, route guards, and XSS safety.
- [ ] CI runs lint (without masking unused imports), all tests, production build, and container image builds on every PR.

---

## 12. Docker and Deployment Architecture

**`[Observed]`** DownBot uses **three distinct runtime topologies**. Importantly, **Docker is verified for local containerization and CI image-build checks only** — there is no `render.yaml`, Dockerfile deploy manifest, or CD workflow proving Render deploys from `backend/Dockerfile` (or Vercel from `frontend/Dockerfile`).

| Environment | Frontend Serving | API Proxying | Backend Execution | Database | External Local Services |
| --- | --- | --- | --- | --- | --- |
| **Local Dev** (`npm run dev`) | Vite dev server (`127.0.0.1:5173`) | `vite.config.js` proxies `/api` → `http://127.0.0.1:5001` | `node --watch --env-file=.env src/server.js` | Local MongoDB or Atlas | `localhost:18789` (OpenClaw), `localhost:5678` (n8n) |
| **Local Docker** (`docker compose up`) | `nginx:alpine` on `:80` serving `frontend/dist` | `frontend/nginx.conf` proxies `/api` → `http://backend:5001` (`proxy_buffering off`, `proxy_read_timeout 300s` for SSE!) | `node:22-alpine` (`node src/server.js`), `env_file: ./backend/.env`, `extra_hosts: host.docker.internal:host-gateway` | Atlas or host Mongo via `host.docker.internal` | n8n reachable via `host.docker.internal`; **OpenClaw blocked** because validator rejects non-`localhost`/`127.0.0.1`! |
| **Production** *(as documented in `README.md`, `vercel.json`, `AI_USAGE_LOG.md`)* | **Vercel** static Vite build | `vercel.json` rewrites `/api/:path*` → Render backend URL; `/(.*)` → `/index.html` | **Render** Express API (`trust proxy = 1` for `express-rate-limit` client IP) | **MongoDB Atlas** | OpenClaw unavailable (local loopback only); n8n requires public `http(s)` `N8N_WEBHOOK_URL` |

**Container implementation details verified:**
- **`backend/Dockerfile`**: Single-stage `node:22-alpine`. Copies root `package.json`, `package-lock.json`, `backend/package.json`, `frontend/package.json`, then runs `npm ci --omit=dev --include-workspace-root -w backend` (which also brings in root-level `@langchain/*` packages!). Copies `backend/src` only (no `.env`). `HEALTHCHECK` fetches `http://127.0.0.1:5001/api/v1/auth/me` and treats any status `< 500` (including `401`) as healthy.
- **`frontend/Dockerfile`**: Multi-stage (`node:22-alpine` builder → `nginx:alpine` runtime). Copies `frontend/nginx.conf` and `dist/`. Healthcheck runs `wget -qO- http://127.0.0.1/`.
- **`docker-compose.yml`**: `frontend` uses `depends_on: backend: condition: service_healthy`.
- **`frontend/nginx.conf`**: Disables proxy buffering (`proxy_buffering off`) and raises read timeout (`300s`) specifically so SSE chat streams and long report deliveries do not buffer or prematurely time out.
- **Note on `vercel.json`**: Hardcodes the Render backend URL (`https://downbot-backend-os9r.onrender.com/api/:path*`).

---

## 13. Git and Project Management Conventions

**`[Observed]`**
- **Branching strategy:** Single branch `main` (local & `origin/main`); no feature branches, tags, release branches, or PR history visible in local Git metadata.
- **Commit history (17 commits, Dec 2026, single author):** Mixed style — some follow Conventional Commits (`feat:`, `fix:`, `config:`, `docs:`) and others are informal (`First Commit`, `Small fix /`, `Same fix`, `Refresh issue fix`, `Evidences-Snap`).
- **`.gitignore` policy (gap found):** Contains `node_modules/`, `.env`, `.env.*`, `dist/`, `build/`. Because `.env.*` lacks a `!.env.example` negation rule, **`backend/.env.example` is gitignored and NOT tracked in Git** (verified via `git check-ignore -v backend/.env.example`), meaning fresh clones cannot run `cp backend/.env.example backend/.env` as instructed by `README.md`!
- **`.dockerignore` policy:** Properly ignores `node_modules`, `.git`, `.gitignore`, `.env`, `.env.*`, `dist`, `build`, `*.log`, `.DS_Store`.
- **Documentation layout:** Root `README.md`, `backend/README.md`, `AI_USAGE_LOG.md`, `docs/TEST_CASES.md`, `docs/Evidence/*.png`, and now this blueprint. (No `frontend/README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, or PR template.)
- **CI triggers:** `.github/workflows/ci.yml` runs on `push` and `pull_request` targeting `main`.

---

## 14. Architecture Decisions and Reasoning (ADRs)

| ID | Decision | Evidence Tag | Problem | Implementation | Advantages | Trade-offs / Alternatives |
| --- | --- | --- | --- | --- | --- | --- |
| **ADR-01** | npm Workspaces Monorepo (`backend`, `frontend`) | `[Observed]` | Coordinate full-stack JS app with shared lint/dev/test scripts | Root `package.json` `"workspaces": ["backend", "frontend"]` + `concurrently` | Single `npm ci`, single ESLint config, atomic full-stack commits | Root deps leak into workspaces (e.g., `@langchain/*` placed at root instead of `backend/package.json`) |
| **ADR-02** | Plain JavaScript ESM + JSDoc instead of TypeScript | `[Observed]` *(explicit in `87dd9dc:README.md`)* | Adapt `backend-boilerplate` skill without compile/transpile overhead | `.js` ESM, `src/types/*.js` JSDoc `@typedef`, `node --watch` | Zero build step for backend, native Node execution | No compile-time type checking; caught issues like `context.context` null deref or unused imports slip through |
| **ADR-03** | Zero-CORS Same-Origin `/api` Proxy | `[Observed]` *(explicit in `87dd9dc:README.md`)* | Avoid CORS complexity & cross-origin cookie issues | Relative `/api/v1/*` URLs proxied by Vite, Nginx, and Vercel | Works smoothly with `SameSite=Strict` cookies; no `cors` dependency | Hostname mismatch (`localhost` vs `127.0.0.1`) breaks cookies; Vercel rewrites hardcode backend URL; trailing-slash sensitivity |
| **ADR-04** | In-Memory Access JWT + Rotating `HttpOnly` Refresh Cookie | `[Observed]` *(explicit in `87dd9dc:README.md`)* | Minimize XSS token theft & prevent refresh replay | `15m` access token in Redux; `7d` cookie (`Path=/api/v1/auth`, `SameSite=Strict`); atomic DB CAS rotation | Zero `localStorage` exposure; replay/concurrent races blocked | Single session per user (second login invalidates first); uncoordinated tabs race; stateless access tokens stay valid up to `15m` after logout; stored refresh token is **not hashed** in DB despite README claim |
| **ADR-05** | Layered Backend (`routes → controller → services → DAO → models`) | `[Observed]` | Separate HTTP, business/AI integrations, and Mongoose persistence | Initially no `services/` (`87dd9dc:README.md`); added `services/{ai,rag,research,n8n}/` as integrations grew | Clear boundaries; DAOs isolate ownership filters | Small duplication of validation/boilerplate; `conversation.controller.js` grew large |
| **ADR-06** | 4-Layer Feature-Based Frontend (`API/`, `State/`, `Hooks/`, `UI/`) | `[Observed]` *(explicit in `README.md`)* | Keep UI decoupled from HTTP & state mechanics | Per-feature folders; factory APIs receiving session callbacks | Clean feature isolation, testable API clients without Redux | Some drift: `conversation/UI` dispatches Redux directly; `auth/UI` hosts shared shell components |
| **ADR-07** | SSE over HTTP `POST` (`fetch` stream) for AI Chat | `[Inferred]` *(mechanism `[Observed]`)* | Stream incremental LLM deltas while sending JSON body + Bearer token | `res.setHeader('Content-Type', 'text/event-stream')` + frontend `ReadableStream` parser | Simpler than WebSockets; supports auth header & POST body; Nginx `proxy_buffering off` | One-directional; requires custom SSE chunk parser; errors after headers flush cannot use JSON envelope |
| **ADR-08** | Dual-Mode Pinecone Adapter + `user_<userId>` Namespaces | `[Observed]` *(rationale `[Inferred]`)* | Enforce multi-tenant RAG isolation across Pinecone index types | `describeIndex()` cached check routes to `index.documents.*` or `index.*` | Prevents cross-user retrieval; works on both newer document and classic vector indexes | Extra `describeIndex()` cold-start call; no background queue for large PDFs |
| **ADR-09** | Lazy-Initialized Cached Tavily MCP with Empty Fallback | `[Observed]` *(commit `66bfc54`)* | Prevent server startup / CI failures when MCP URL is missing or down | `getMcpTools()` memoizes promise/result, returns `[]` on failure | Fast startup; graceful degradation; retries on next request after failure | First chat message pays discovery latency; no dedicated health metric or unit test |
| **ADR-10** | Loopback-Only OpenClaw Gateway (`:18789`) | `[Observed]` | Prevent SSRF and avoid exposing privileged local browser agent | Exact URL allowlist in both `env.js` and `openclaw.service.js`; passes only `query` | Strong SSRF boundary; zero private data leakage in prompt | Local-only; breaks in Docker (`host.docker.internal` rejected) and hosted cloud deployments |
| **ADR-11** | Synchronous No-Retry n8n Webhook Delivery | `[Observed]` *(comment in `report.service.js:19`)* | Avoid duplicate Google Docs and duplicate emails on slow/failed webhooks | Single `fetch` POST + `AbortController` timeout + in-memory `Set` lock | Eliminates accidental retry storms | In-memory lock is single-instance only; long HTTP request (up to 60 s); no delivery history persisted |
| **ADR-12** | Tailwind v4 `@theme` Tokens + OS Dark Mode | `[Observed]` | Consistent palette/light-dark theming with minimal CSS | Semantic CSS vars in `styles.css` overridden under `prefers-color-scheme: dark` | Zero JS theme flicker; Markdown inherits theme | No manual user theme toggle |
| **ADR-13** | DI Factories for Testable Controllers & Tools | `[Observed]` *(rationale `[Inferred]`)* | Test RAG/OpenClaw/n8n paths without live API keys or module mocking hacks | Optional dependency objects with production defaults | Fast, deterministic, zero-network CI tests | Not yet applied to `auth.controller.js` or `conversation.controller.js` |
| **ADR-14** | Port `5001` Default & Node `>=22.22.0` | `[Observed]` *(explicit in `87dd9dc:README.md`)* | Avoid macOS AirPlay port `5000` conflict and match frontend tooling | `PORT || 5001`; root `engines.node` | Works out of the box across macOS/Linux/Windows | Must keep Vite proxy, Dockerfile, Compose, and Nginx synced on `5001` |

---

## 15. Observed Inconsistencies, Gaps, and Documentation Drift

**`[Observed]`** Every discrepancy below was verified directly in the repository:

| # | Area | Observed Inconsistency / Risk | File Reference(s) |
| --- | --- | --- | --- |
| 1 | **OpenClaw test regression & error leak** | `openclaw.service.js` sends `model: 'openclaw'` + string `input` (failing `openclaw.tool.test.js:59`) and logs/returns raw upstream `errorBody.slice(0, 1000)`. | `openclaw.service.js:121-139`, `openclaw.tool.test.js:59-62`, commit `3f074a9` |
| 2 | **Refresh token storage doc mismatch** | `backend/README.md:51` states refresh tokens are *"hashed/persisted"*, but code stores and compares `User.refreshToken` in **plaintext** (only `password` is hashed). | `auth.controller.js:34,75,79`, `user.model.js:8,11-13`, `backend/README.md:51` |
| 3 | **Stale `README.md` trailing-slash note** | `README.md:150` warns `knowledge.api.js` `list()` calls `request('/')`, but it already calls `request('')`. | `README.md:150`, `knowledge.api.js:142` |
| 4 | **Stale `AI_USAGE_LOG.md` & `TEST_CASES.md` notes** | `AI_USAGE_LOG.md:30` describes `timeoutHandle.unref?.()` as fixing CI cancellations (commits `66bfc54`/`27129d0` actually *removed* `.unref?.()`). `TEST_CASES.md:444` calls `openclaw.service.js` *"modified in the working tree"* though it is committed in `3f074a9`. | `AI_USAGE_LOG.md:30`, `docs/TEST_CASES.md:444`, git history |
| 5 | **`.env.example` gitignored** | `.gitignore` rule `.env.*` ignores `backend/.env.example` without `!.env.example`, so it is missing from Git despite `README.md` instructing `cp backend/.env.example backend/.env`. | `.gitignore:3`, `README.md:90` |
| 6 | **Missing `COHERE_API_KEY` startup check** | `env.js` requires `GROQ_API_KEY`, not `COHERE_API_KEY`, even though primary chat replies (`main.service.js`) and embeddings require Cohere. | `env.js:3-8`, `main.service.js:17-23` |
| 7 | **Null dereference in `getUserContext`** | `return context.context` throws `TypeError` when a user has no saved `Context` document yet, and `Context.user` has no unique index. | `memory.tool.js:15-16`, `context.model.js:9-13` |
| 8 | **Unused `Conversation.lastMessage` & missing sort** | Schema defines `lastMessage` and index `{ user: 1, lastMessage: -1 }`, but messages never update `lastMessage` and `findConversationsByUser` does not `.sort()`; frontend sorts client-side by `createdAt`. | `conversation.model.js:16-20`, `conversation.dao.js:24-26`, `conversation.slice.js:15` |
| 9 | **Hardcoded Mongo `11000` message** | Any duplicate-key error returns `409 "An account with this email already exists"` with `field: 'email'`. | `error.middleware.js:16-19` |
| 10 | **SSE `res.end()` before DB save** | `handleMessage` calls `res.end()` before `await createMessage({ role: 'assistant' })`, creating a race/silent persistence failure window and no post-header SSE error event. | `conversation.controller.js:207-215` |
| 11 | **Workspace dependency placement** | `@langchain/mcp-adapters` is imported by `backend/src/controller/conversation.controller.js` but declared only in root `package.json`; `@langchain/langgraph` is in root `package.json` with no direct import in source. | `package.json:28-34`, `backend/package.json` |
| 12 | **Frontend 4-layer drift & duplicated HTTP logic** | `conversation/UI` calls Redux directly; `auth/UI` hosts shared layout primitives; `conversation.api.js` and `knowledge.api.js` duplicate `fetch` retry/error helpers; `knowledge.api.js` mixes `fetch` and `axios`. | `features/{auth,conversation,knowledge}/` |
| 13 | **Validation mismatch & ESLint blind spot** | `PdfUploader.jsx` checks MIME **OR** `.pdf`, backend requires MIME **AND** `.pdf`; `knowledge.tool.js` caps `topK` at `15` vs validator `20`; `eslint.config.js` `varsIgnorePattern: '^[A-Z_]'` hides unused PascalCase imports in `main.service.js`. | `PdfUploader.jsx:17`, `upload.middleware.js:13-15`, `knowledge.tool.js:89`, `knowledge.validator.js:21`, `eslint.config.js:17`, `main.service.js:1-5` |
| 14 | **Timeout default & single-instance locks** | `env.js` defaults `N8N_TIMEOUT_MS` to `60000` while `report.service.js` falls back to `30000`; `credentialsLimiter` and `inFlightReportDeliveries` are in-memory (single instance only). | `env.js:76-80`, `report.service.js:47`, `auth.routes.js:11`, `conversation.controller.js:256` |
| 15 | **Missing `conversationId` validator & `/health` route** | `GET /messages/:conversationId` lacks `isMongoId()` validation; Docker healthcheck probes `/api/v1/auth/me` (`status < 500`) due to no `/health` endpoint. | `conversation.routes.js:38`, `backend/Dockerfile:22-23` |
| 16 | **Naming, quotes & dead code** | `ai-tittle.service.js` typo; `DAO/` vs `controller/` vs `routes/` casing; mixed single/double quotes; commented-out debug logs in `conversation.controller.js:71-89` and `ChatGroq` block in `main.service.js:9-15`; leftover `services/.gitkeep`. | See listed files |
| 17 | **OpenClaw inside Docker** | `docker-compose.yml` configures `host.docker.internal`, yet OpenClaw's validator rejects any hostname outside `127.0.0.1` and `localhost`. | `docker-compose.yml:15-16`, `openclaw.service.js:3,16` |
| 18 | **Outdated `conversation.routes.js` JSDoc comment** | Route JSDoc says `conversationId is optional` while validator and controller actually read `req.body.conversation`. | `conversation.routes.js:21`, `conversation.validator.js:17`, `conversation.controller.js:115` |

---

# My Standard Project Development Blueprint

> **`[Recommended]`** Stack-agnostic engineering rulebook distilled from DownBot's strengths and lessons learned. Apply these standards whether building with React/Express/MongoDB, Next.js/PostgreSQL, Python/FastAPI, Go, or mobile clients.

### 1. Recommended Repository Structure

```text
<project-name>/
├── .github/workflows/ci.yml       # Automated lint, test, build, container checks
├── .editorconfig                   # Consistent whitespace, line endings, charset
├── .gitignore                     # Ignore secrets/build output; negate !.env.example
├── .dockerignore
├── docker-compose.yml             # Local dev/container parity
├── README.md                      # Quick start, architecture diagram, env names, limitations
├── docs/
│   ├── ARCHITECTURE.md            # Decisions (ADRs) & data flows
│   └── TEST_CASES.md              # Functional & edge-case coverage tracker
├── frontend/                      # (or web/ / client/)
│   ├── .env.example               # Tracked placeholder names only (no secrets)
│   ├── Dockerfile
│   └── src/
│       ├── app/                   # Bootstrap, router, global store, error boundary, 404
│       ├── shared/                # Cross-feature UI primitives, HTTP client, helpers
│       └── features/
│           └── <feature>/         # Self-contained vertical slice: api/, state/, hooks/, ui/
└── backend/                       # (or api/ / server/)
    ├── .env.example               # Tracked placeholder names only
    ├── Dockerfile
    ├── src/
    │   ├── app.*                  # App/middleware wiring (no listen() for easy testing)
    │   ├── server.*               # Entry point: connect DB, listen, graceful shutdown
    │   ├── config/                # Fail-fast frozen env config & DB lifecycle
    │   ├── routes/                # Thin endpoint declarations + middleware chains
    │   ├── middleware/            # Auth, validation, upload, rate limit, notFound, errorHandler
    │   ├── validators/            # Input schemas (body, params, query)
    │   ├── controllers/           # HTTP orchestration, ownership checks, DTO mapping
    │   ├── services/              # Business logic & external integrations (no req/res)
    │   ├── repositories/          # (or dao/) Single-table/collection DB queries only
    │   ├── models/                # Schemas, constraints, indexes
    │   ├── types/                 # Shared contracts / interfaces / schemas
    │   └── utils/                 # Generic stateless helpers (AppError, response envelope)
    └── tests/                     # Unit + integration + HTTP route tests
```

### 2. Frontend Architecture Rules

- Organize by **feature**, not file type (`features/<domain>/{api,state,hooks,ui}`).
- **Strict layer direction:** `ui` → `hooks` → (`api` + `state`). UI components never issue raw HTTP calls; `api/` modules never import global state stores directly (pass callbacks/DI).
- Place primitives used by ≥2 features into `shared/`; avoid cross-feature UI imports.
- Centralize **one** HTTP client wrapper with auth header injection, single-flight token refresh, timeout handling, and error normalization (keep streaming/upload adapters inside it rather than duplicating retry logic).
- Reset all user-scoped state slices on sign-out to prevent cross-account data leaks.
- Guard routes with a boot-session gate so protected views never flash before session check settles.
- Keep ephemeral/streaming data in narrow slices/selectors so high-frequency updates don't re-render whole lists.
- Handle **all 4 UI states** on every async view: loading, error (with retry where appropriate), empty, and success.
- Use design tokens (CSS variables or theme object) for colors/typography/spacing, accessible semantics (`label`, `role="alert"`, `role="status"`, keyboard/focus support, 44px touch targets), and reduced-motion respect.

### 3. Backend Architecture Rules

- Enforce strict **one-way layering**: `routes → middleware/validators → controllers → services → repositories/dao → models`.
- Keep `app` construction separate from `server` startup (`listen` + graceful `SIGINT`/`SIGTERM` shutdown).
- Validate **all** required environment variables at startup in a single module; freeze the exported config; never read raw env vars scattered across modules.
- Support dependency injection (optional parameter objects with production defaults) on services and complex controllers for zero-network unit testing.
- Expose a lightweight unauthenticated **`/health`** (or `/healthz`) endpoint for container orchestrators and uptime monitors.
- Keep controllers thin and split by sub-domain before they exceed ~200–250 lines.
- Use explicit DTO allowlists when returning user/sensitive records — never serialize raw database objects.
- Always clean up timers, abort listeners, file handles, parsers, and stream readers in `finally` blocks.
- For streaming responses (SSE/chunked), finalize persistence cleanly (or emit a final `done`/`error` event) so clients never see a premature close or silent DB write failure.

### 4. Database Organization Rules

- Define schemas with explicit constraints, enums, length/numeric bounds, and compound indexes matching actual query sort/filter patterns.
- Wait for index creation (or run explicit versioned migrations) before serving traffic.
- Enforce **owner scoping** inside repository queries (`WHERE id = ? AND user_id = ?`), never trusting only an ID from the request.
- Use references/foreign keys for unbounded child collections (messages, logs, events) instead of unbounded embedded arrays.
- Add unique constraints/indexes for 1:1 records (e.g., user context/settings) and natural keys (email).
- Audit every schema field: remove or populate unused fields (don't leave dead `lastMessage`-style columns).
- Use atomic conditional updates (compare-and-swap / transactions) for concurrency-sensitive mutations (token rotation, inventory, billing).
- Store hashes — never plaintext — for passwords, refresh tokens, API tokens, and one-time codes.
- Plan compensating cleanup (or outbox/idempotency records) whenever writes span two stores (e.g., DB + object/vector store).

### 5. API Design Rules

- Prefix APIs with an explicit version (`/api/v1`).
- Use consistent plural resource nouns (`/conversations`, `/documents`), standard HTTP verbs, and no trailing-slash ambiguity.
- Standardize one JSON response envelope for success and one for error across all non-streaming routes (with accurate HTTP status codes: `200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `413`, `422`, `429`, `500`, `502`, `503`, `504`).
- Validate request **body, query, and path params** declaratively at the route boundary; keep client and server rules identical (shared constants/schemas when possible).
- Bound request body size, upload file size, pagination limits, and external call timeouts.
- Set `Cache-Control: no-store` on authentication/session/PII endpoints.
- Design non-idempotent side-effect endpoints (emails, payments, report delivery) with **no blind retries**, idempotency keys, and durable status tracking where multi-instance scaling is expected.

### 6. Coding Conventions

- Enforce formatting (Prettier) and linting (ESLint/equivalent) automatically in CI — avoid overly broad ignore patterns that mask unused imports.
- Prefer strict static typing (TypeScript, Pydantic/mypy, Go types) for new projects; if using dynamic JS, maintain JSDoc contracts on all module boundaries.
- Keep one consistent casing scheme per layer, one quote style, and explicit module extensions where required.
- Write small, single-purpose functions; delete dead/commented-out code immediately (Git preserves history).
- Keep comments focused on **why** (invariants, edge cases, race conditions), not restating obvious code.
- Use a structured logger (JSON logs in production, pretty logs in dev, silent in tests) with automatic secret/PII redaction.
- Declare runtime dependencies inside the specific workspace/package that imports them.

### 7. Security Rules

- **Auth & Sessions:** Short-lived access tokens kept in memory (never `localStorage`/`sessionStorage`); `HttpOnly`, `SameSite`, `Secure` (prod) rotating refresh cookies; distinct signing secrets/audiences; hash stored refresh tokens; atomic rotation + replay detection; password hashing with strong KDF (bcrypt/Argon2) respecting max byte limits; timing-safe login errors; generic failure messages that prevent account enumeration.
- **Input & Output Safety:** Parameterized DB queries, strict schema validation, filename sanitization (`basename` + allowlist), MIME + extension + size checks (plus magic-byte inspection for high-risk uploads), no raw HTML injection when rendering user/AI content, `rel="noopener noreferrer"` on external links.
- **Network & Proxies:** Prefer same-origin `/api` proxying (or strict explicit CORS allowlists — never `*` with credentials); set accurate `trust proxy` depth; apply shared/Redis-backed rate limiting when scaling beyond one instance; enforce strict URL/IP allowlists (block private/metadata IPs) for any server-side outbound fetch (SSRF defense).
- **Secrets:** Never commit `.env` files, keys, tokens, or connection strings; validate no secrets leak in error responses, LLM tool outputs, or logs; keep least-privilege API scopes.

### 8. Testing Standards

- Test pyramid: fast unit tests (pure logic, parsers, validators, reducers) + integration tests (real/in-memory DB, concurrency races, multi-tenant isolation) + route/API contract tests (every endpoint's happy path + `400`/`401`/`404`/`413`/`422`/`429`) + critical UI flow tests.
- Mock/inject external HTTP/AI/webhook dependencies; CI tests must **never** call paid/live third-party APIs.
- Always test failure modes: invalid config, HTTP errors, malformed JSON, timeouts, abort/cancel, duplicate requests, and secret non-leakage.
- Keep tests green on every commit — fix or explicitly quarantine failing tests rather than shipping red assertions.

### 9. Git Conventions

- Protect `main`; work on short-lived branches (`feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`) merged via PR with passing CI.
- Follow **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `ci:`, `config:`) with clear imperative summaries.
- Always include `!.env.example` in `.gitignore` after `.env.*` so templates stay tracked.
- Never commit build outputs, local DB dumps, secrets, or IDE clutter.

### 10. Documentation Requirements

- **`README.md`:** Purpose, architecture diagram, exact prerequisites, quick start, env variable **names only**, dev/test/build commands, deployment topology, known limitations.
- **Module/API docs:** Endpoint contracts, auth requirements, status codes, schema summary (keep synced with code — flag outdated notes during code review).
- **ADRs:** Short records documenting non-obvious choices, trade-offs, and rejected alternatives.
- **Keep docs honest:** Distinguish observed behavior from planned features, and never claim unverified security properties (e.g., claiming tokens are hashed if they are not).

### 11. Deployment Standards

- Maintain clear parity and explicit docs separating **local dev**, **local containerized**, and **cloud production** topologies.
- Use multi-stage Docker builds, pinned major runtime versions, non-root users where feasible, `.dockerignore`, `HEALTHCHECK` against `/health`, and zero `.env` files baked into images.
- Configure reverse proxies explicitly for streaming/SSE (`proxy_buffering off`, appropriate read timeouts) and SPA fallback routing.
- Externalize environment-specific URLs (avoid hardcoding backend URLs inside repo configs where platform env vars suffice).
- Use shared stores (e.g., Redis) for rate limiters, locks, and caches when running >1 backend replica.
- Run CI on every PR (`install → lint → test → build → docker build`).

### 12. Pre-Development Checklist

- [ ] Define problem scope, core user flows, and non-goals.
- [ ] Select appropriate tech stack for the problem (do not force a previous stack).
- [ ] Design repository layout, layer boundaries, and naming rules.
- [ ] Sketch data model, ownership/tenancy rules, indexes, and external store sync strategy.
- [ ] Define API contract (versioning, response envelope, status codes, streaming needs).
- [ ] Identify all external services, auth model, timeout/retry policy, and fallback behavior.
- [ ] Set up `.gitignore` (with `!.env.example`), `.editorconfig`, formatter, linter, test runner, and CI skeleton.
- [ ] Create tracked `.env.example` files with placeholder names and startup validation rules.

### 13. Development Checklist

- [ ] Follow strict layer separation (no HTTP in UI, no DB in controllers, no `req`/`res` in services).
- [ ] Add/update validators for body, query, and path params on every endpoint.
- [ ] Scope every read/update/delete query by authenticated owner/tenant.
- [ ] Handle loading, error, empty, and retry states in UI; handle timeout/cancel/cleanup in backend.
- [ ] Reset user state on sign-out and guard against stale async responses.
- [ ] Write unit + integration + route tests covering happy paths and edge/error cases.
- [ ] Remove dead/commented code, stray logs, and unused imports before opening a PR.
- [ ] Update `README.md`, API docs, and ADRs in the same PR as behavior changes.

### 14. Pre-Deployment Checklist

- [ ] All CI checks green (lint, backend tests, frontend tests, production build, Docker image builds).
- [ ] Zero failing or skipped critical tests (especially auth, isolation, timeout, and validation).
- [ ] All required production env vars configured in host secret store (unique strong secrets, proper DB URI, production webhook URLs, exact `trust proxy` setting).
- [ ] Refresh/session cookies verified (`HttpOnly`, `Secure`, `SameSite`, correct `Path`/domain) over HTTPS.
- [ ] Reverse proxy verified for SPA refresh fallback, `/api` routing (no trailing-slash redirects), and SSE streaming (`proxy_buffering off`).
- [ ] Rate limiting, body limits, upload limits, and SSRF allowlists active and verified.
- [ ] `/health` endpoint responding `200`, structured logs active with no secret leakage, and backups/monitoring enabled on managed database.
- [ ] Known limitations (e.g., local-only tools, single-instance limits) explicitly documented and accepted.
