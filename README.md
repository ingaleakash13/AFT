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
