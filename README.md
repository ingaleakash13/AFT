# AI Avatar For Company

An internal AI-powered knowledge assistant for company employees. Ask questions about company policies, documents, and procedures — and get accurate, source-grounded answers. Supports voice input/output and multilingual Indian language TTS.

---

## Features

- **RAG Pipeline** — Upload documents (PDF, DOCX, XLSX, CSV, TXT); they are embedded and stored in a vector database. Questions are answered strictly from the indexed content.
- **Department Filtering** — Documents and queries are scoped to departments (e.g. HR, General).
- **Role-Based Access** — Three roles: `employee`, `team_lead`, `admin`. Only admins can upload or delete documents.
- **Voice I/O** — Speech-to-text and text-to-speech via [Sarvam AI](https://www.sarvam.ai/) with Indian language support.
- **Voice Cloning** — Clone a custom voice (WAV upload) for TTS playback using [Chatterbox TTS](https://github.com/resemble-ai/chatterbox).
- **JWT Authentication** — Stateless auth with configurable token expiry.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 21, Tailwind CSS |
| Backend | FastAPI, Python 3.11+ |
| Auth | JWT (python-jose), bcrypt |
| Database | SQLite via SQLAlchemy |
| Vector Store | ChromaDB |
| RAG Framework | LlamaIndex |
| LLM | HuggingFace Inference API (Qwen 2.5 7B) |
| Embeddings | BAAI/bge-small-en-v1.5 |
| TTS / STT | Sarvam AI (Bulbul v2 / Saarika v2.5) |
| Voice Cloning | Chatterbox TTS (local inference) |

---

## Project Structure

```
ai-avatar-for-company/
├── backend-fastapi/
│   ├── app/
│   │   ├── auth/               # JWT auth, user model, role guards
│   │   ├── database/           # SQLAlchemy engine and session
│   │   ├── document_processor/ # File upload, text extraction
│   │   ├── rag_engine/         # LlamaIndex indexing and querying
│   │   ├── voice/              # Sarvam TTS/STT, Chatterbox voice cloning
│   │   ├── config.py           # Pydantic settings (reads from .env)
│   │   └── main.py             # FastAPI app entrypoint
│   ├── uploads/                # Uploaded documents (gitignored)
│   │   ├── general/
│   │   └── hr/
│   ├── chroma_db/              # ChromaDB vector store (gitignored)
│   ├── sqlite_db/              # SQLite database file (gitignored)
│   ├── voices/                 # Voice reference audio files (gitignored)
│   ├── voices.json             # Voice registry
│   ├── requirements.txt
│   ├── .env                    # Your local secrets (gitignored)
│   └── .env.example            # Template — copy this to .env
├── frontend-angular/
│   ├── src/
│   │   └── app/
│   │       ├── pages/          # chat, login, admin pages
│   │       └── services/       # API, auth, Sarvam services
│   ├── angular.json
│   └── package.json
├── .gitignore
└── README.md
```

---

## Prerequisites

- Python 3.11+
- Node.js 20+ and npm
- A [HuggingFace](https://huggingface.co/) account with Inference API access
- A [Sarvam AI](https://www.sarvam.ai/) API key (for voice features)

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/ai-avatar-for-company.git
cd ai-avatar-for-company
```

### 2. Backend

```bash
cd backend-fastapi

# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

> **Voice cloning note:** If you hit Windows MAX_PATH errors installing `chatterbox-tts`, use:
> ```bash
> pip install chatterbox-tts --no-deps
> ```

#### Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
SECRET_KEY=your-long-random-secret-key
HF_API_TOKEN=your-huggingface-api-token
HF_MODEL_ID=Qwen/Qwen2.5-7B-Instruct
EMBEDDING_MODEL=BAAI/bge-small-en-v1.5
SARVAM_API_KEY=your-sarvam-api-key
```

| Variable | Description |
|---|---|
| `SECRET_KEY` | Random string used to sign JWT tokens. Use any long random value. |
| `HF_API_TOKEN` | HuggingFace Inference API token. Get it from [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens). |
| `HF_MODEL_ID` | HuggingFace model ID to use as LLM. Default: `Qwen/Qwen2.5-7B-Instruct`. |
| `EMBEDDING_MODEL` | Sentence embedding model. Default: `BAAI/bge-small-en-v1.5`. |
| `SARVAM_API_KEY` | Sarvam AI subscription key. Get it from [sarvam.ai](https://www.sarvam.ai/). Leave empty to disable voice features. |

#### Run the backend

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`.
Interactive API docs: `http://localhost:8000/docs`

> On first start, the app automatically creates `sqlite_db/`, `chroma_db/`, `uploads/general/`, `uploads/hr/`, and `voices/` directories. The SQLite database schema is also created automatically.

### 3. Frontend

```bash
cd frontend-angular
npm install
ng serve
```

Open `http://localhost:4200` in your browser.

---

## Running on Localhost

After completing setup, use these commands every time you want to start the project.

**Terminal 1 — Backend**

```bash
cd backend-fastapi

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

uvicorn app.main:app --reload
```

Backend runs at: `http://localhost:8000`
API docs (Swagger UI): `http://localhost:8000/docs`

**Terminal 2 — Frontend**

```bash
cd frontend-angular
ng serve
```

Frontend runs at: `http://localhost:4200`

> Both servers must be running at the same time. The frontend proxies API calls to the backend via `proxy.conf.json`.

---

## How to Use

### Step 1 — Register the first admin

Once both servers are running, open `http://localhost:4200`.

You will see the login screen. Before logging in, register your first user via the API (the registration endpoint is public):

```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@company.com", "full_name": "Your Name", "password": "yourpassword", "role": "employee"}'
```

Then promote that user to admin by opening the database and updating the role:

```bash
# Windows (SQLite CLI or any DB browser like DB Browser for SQLite)
sqlite3 backend-fastapi/sqlite_db/app.db "UPDATE users SET role='admin' WHERE email='admin@company.com';"
```

> Alternatively, use [DB Browser for SQLite](https://sqlitebrowser.org/) to open `sqlite_db/app.db` and edit the `role` column visually.

---

### Step 2 — Log in

Open `http://localhost:4200`, enter your email and password, and click **Sign In**.

- Admins land on the **Dashboard** with access to document upload and management.
- Employees land directly on the **Chat** page.

---

### Step 3 — Upload company documents (Admin only)

Go to the **Upload** page from the sidebar.

1. Select a file — supported formats: `.pdf`, `.docx`, `.xlsx`, `.xls`, `.csv`, `.txt`
2. Enter a **Title** (e.g. "Leave Policy 2025")
3. Choose a **Department** — `general` or `hr` (controls who can query it)
4. Click **Upload**

The document is automatically extracted, chunked, embedded, and stored in ChromaDB. It is immediately queryable.

> Upload all relevant company documents before sharing access with employees.

---

### Step 4 — Ask questions (All users)

Go to the **Chat** page.

Type any question related to uploaded company documents:

- *"What is the annual leave entitlement?"*
- *"What is the process for applying for sick leave?"*
- *"What are the office public holidays this year?"*

The assistant answers strictly from the uploaded documents. If the information is not in the knowledge base, it responds:
> *"I don't have information about that in the company knowledge base."*

Each answer shows a **confidence score** and lists the **source documents** it drew from.

---

### Step 5 — Use voice features

On the Chat page, click the **microphone** icon to speak your question instead of typing (requires `SARVAM_API_KEY`).

The assistant's answer is also read aloud using text-to-speech. You can:
- Switch between available **voices** in the voice selector
- Change the **language** for TTS output (supports Indian languages via Sarvam AI)

---

### Step 6 — Clone a custom voice (Optional)

To use a specific person's voice for TTS:

1. Record a clear WAV audio sample (10–30 seconds, minimal background noise)
2. Go to the voice settings in the app
3. Upload the WAV file with a name (e.g. "Akash Ingale")
4. Select that voice in the chat interface

The voice is cloned locally using Chatterbox TTS — no audio data is sent to any external service.

---

## API Overview

### Auth

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Login, receive JWT | Public |
| GET | `/auth/me` | Get current user info | Authenticated |

### Documents

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/documents/upload` | Upload and index a document | Admin |
| GET | `/documents/` | List all indexed documents | Admin |
| DELETE | `/documents/{filename}` | Remove a document | Admin |
| DELETE | `/documents/all` | Clear all documents | Admin |

**Supported file types:** `.pdf`, `.docx`, `.xlsx`, `.xls`, `.csv`, `.txt`

### RAG Query

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/query` | Ask a question against the knowledge base | Authenticated |

Request body:
```json
{
  "question": "What is the leave policy?",
  "department": "hr"
}
```

Response:
```json
{
  "answer": "Employees are entitled to...",
  "sources": [{"title": "...", "department": "hr", "score": 0.87}],
  "confidence": 0.87
}
```

### Voice

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/voice/voices` | List available voices | Authenticated |
| POST | `/voice/tts` | Text-to-speech via Sarvam AI | Authenticated |
| POST | `/voice/stt` | Speech-to-text via Sarvam AI | Authenticated |
| POST | `/voice/clone` | Upload WAV to clone a new voice | Authenticated |
| POST | `/voice/tts-local` | TTS using a cloned voice (Chatterbox) | Authenticated |
| DELETE | `/voice/clone/{voice_id}` | Delete a cloned voice | Authenticated |

---

## User Roles

| Role | Permissions |
|---|---|
| `employee` | Query knowledge base, use voice features |
| `team_lead` | Same as employee |
| `admin` | All of the above + upload/delete documents, manage users |

The first user must be registered manually. To promote a user to admin, update the `role` column in the `sqlite_db/app.db` database directly, or add an admin-seeding script.

---

## Environment Notes

- **No data is committed to the repository.** The SQLite database, ChromaDB vector store, uploaded files, and voice recordings are all gitignored.
- **`.env` is gitignored.** Never commit real API keys. Use `.env.example` as the reference template.
- After cloning, run the backend once to auto-create all required directories and the database schema.

---

## License

MIT
