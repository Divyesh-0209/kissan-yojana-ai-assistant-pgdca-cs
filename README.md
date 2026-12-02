# UPAAY AI – Unified Public Assistant for Agricultural Yojanas powered by AI

UPAAY AI is a multilingual chatbot that answers farmers' questions about Indian Government agricultural schemes. It is a **Retrieval-Augmented Generation (RAG)** system: instead of answering from a language model's memory, it searches official scheme documents, retrieves the most relevant passages and asks Google Gemini to answer **only from them**, in the same language the farmer used.

> **Disclaimer:** UPAAY AI is an educational project, not an official government service. It cannot check eligibility, applications or payments for any individual. Always confirm important details with the official scheme portals or the nearest agriculture office.

## Table of Contents

- [Features](#features)
- [Knowledge Base](#knowledge-base)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Common Tasks](#common-tasks)
- [Troubleshooting](#troubleshooting)
- [Cost](#cost)
- [Known Limitations and Roadmap](#known-limitations-and-roadmap)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Document-grounded answers** from official scheme guidelines, with strict rules against guessing or inventing details.
- **Semantic search** using `gemini-embedding-001` embeddings stored in a persistent ChromaDB collection.
- **Smart query routing:** an LLM classifier skips the knowledge-base search for greetings and small talk, and uses the conversation history to classify short replies such as "yes".
- **Multilingual:** replies follow the language and style of the latest user message (English, Hindi, Gujarati, Hinglish, Bengali and more).
- **Conversation memory:** the last 10 messages are sent with every request so follow-up questions work.
- **Chat management:** create, switch and delete conversations; titles are generated from the first message; everything is stored in SQLite.
- **Automatic background indexing** of PDFs with retry, exponential back-off and rate-limit throttling; finished documents are never re-embedded.
- **Safe rendering:** answers are Markdown, parsed with `marked` and sanitized with `DOMPurify`.

## Knowledge Base

Place scheme PDFs in the `data/` folder; they are indexed automatically. The project ships with six documents (138 pages, 635 chunks):

| Document | Topic |
| --- | --- |
| Kisan credit card KCC.pdf | Kisan Credit Card factsheet |
| Note on Modes and processes of e-KYC in PM KISAN scheme.pdf | e-KYC modes for PM-KISAN |
| PRADHAN MANTRI KISAN SAMMAN NIDHI SCHEME.pdf | PM-KISAN operational guidelines |
| PM-KMY - Operational Guidelines.pdf | Pradhan Mantri Kisan Maan Dhan Yojana (farmer pension) |
| PRADHAN MANTRI KRISHI SINCHAYEE.pdf | PMKSY operational guidelines |
| PerDropMoreCropComponentofPMKSY.pdf | Per Drop More Crop (micro-irrigation) |

## How It Works

```mermaid
flowchart TD
    A[Farmer asks a question in the browser] --> B[Flask: POST /get_response]
    B --> C[Save message and load last 10 messages from SQLite]
    C --> D{Router call: Gemini<br/>needs scheme knowledge?}
    D -- yes --> E[Embed question and search ChromaDB<br/>nearest chunks]
    D -- no --> F[Empty context]
    E --> G[Answer call: Gemini<br/>system instruction + history + context + question]
    F --> G
    G --> H[Save reply in SQLite]
    H --> I[Browser renders sanitized Markdown]
```

**Indexing (runs in a background thread at start-up):**

```mermaid
flowchart LR
    P[data/*.pdf] --> X[Extract text<br/>PyPDF2]
    X --> K[Chunk<br/>550 chars, 100 overlap]
    K --> M[Embed<br/>gemini-embedding-001]
    M --> V[(ChromaDB<br/>Schemes_collection_V3)]
    M -.progress.-> S[(SQLite<br/>source_pdfs)]
```

## Tech Stack

| Layer | Technology |
| --- | --- |
| Backend | Python 3.12, Flask 3.1 |
| Generation and routing | Google Gemini (`gemini-3.5-flash-lite`) via the `google-genai` SDK |
| Embeddings | `gemini-embedding-001` |
| Vector database | ChromaDB (persistent, local) |
| Relational database | SQLite |
| PDF extraction | PyPDF2 |
| Structured output | Pydantic |
| Frontend | HTML, CSS, vanilla JavaScript, marked, DOMPurify, Font Awesome |

## Project Structure

```
kissan-yojana-ai-assistant-pgdca-cs/
├── app.py                    # Flask app: routes and RAG orchestration
├── config.py                 # DB_PATH = "chat_history.db"
├── requirements.txt          # Pinned dependencies
├── .env                      # GEMINI_API_KEY (secret, never commit)
├── ai_services/
│   └── gemini_api.py         # Router call and answer call (Gemini), system instructions
├── utility/
│   └── pdf_to_text.py        # PDF extraction, chunking, ChromaDB, background ingestion
├── data/                     # Scheme PDFs (knowledge base)
├── templates/
│   └── index.html            # Complete chat UI (HTML + CSS + JS)
├── static/images/            # Background image
├── chat_history.db           # SQLite database (created automatically)
├── chroma/                   # Vector store (created automatically)
└── app.log                   # Application log (created automatically)
```

## Getting Started

### Prerequisites

- Python 3.12 and `pip`
- Git
- A Gemini API key from [Google AI Studio](https://ai.google.dev/gemini-api/docs/api-key)
- Internet access (Gemini API and CDN-hosted front-end libraries)

### Installation

```bash
# 1. Clone
git clone https://github.com/Divyesh-0209/kissan-yojana-ai-assistant-pgdca-cs.git
cd kissan-yojana-ai-assistant-pgdca-cs

# 2. Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate            # Windows
# source venv/bin/activate       # macOS / Linux

# 3. Install dependencies
pip install -r requirements.txt
```

> On Windows PowerShell, if activation is blocked, run `Set-ExecutionPolicy -Scope Process RemoteSigned` once in that window.
> `requirements.txt` is saved in UTF-16 (PowerShell default); pip reads it correctly.

### Configure

Create a `.env` file in the project root:

```
GEMINI_API_KEY=your_api_key_here
```

### Run

```bash
python app.py
```

Open <http://127.0.0.1:5000/> and ask, for example, *"What is PM-KISAN?"*

**Important:** always start the app from the project root. The database, vector store, log file and `data/` folder are located by relative paths.

### First run

On the first start, a background thread registers each PDF, extracts and chunks its text and writes embeddings to ChromaDB. The page works immediately, but answers for a document are grounded only after its chunks are written. The bundled 635 chunks take roughly 10 to 20 minutes because of the built-in rate-limit pause (10 seconds after every 11 chunks). Later starts skip finished documents.

## Configuration

| Setting | Where | Default | Re-index needed? |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | `.env` | none | No |
| Database path `DB_PATH` | `config.py` | `chat_history.db` | No |
| Generation model | `ai_services/gemini_api.py` | `gemini-3.5-flash-lite` | No |
| System instructions (tone, language, safety) | `ai_services/gemini_api.py` | see file | No |
| Embedding model | `utility/pdf_to_text.py` | `gemini-embedding-001` | **Yes** |
| Collection name | `utility/pdf_to_text.py` | `Schemes_collection_V3` | **Yes** |
| `CHUNK_SIZE` / `CHUNK_OVERLAP` | `utility/pdf_to_text.py` | 550 / 100 | **Yes** |
| Chunks per question (`n_results`) | `app.py` | 10 (Chroma default) | No |
| History window (`LIMIT 10`) | `app.py` | 10 messages | No |
| Host and port | `app.py` (`app.run()`) | 127.0.0.1:5000 | No |

## API Reference

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/` | Chat page |
| GET | `/conversations` | List conversations (newest first) |
| POST | `/conversations` | Create a conversation: `{"id": "conv_...", "title": "New Chat"}` |
| GET | `/conversations/<id>` | Messages of a conversation |
| DELETE | `/conversations/<id>` | Delete a conversation and its messages |
| POST | `/get_response` | Run the RAG pipeline: `{"message": "...", "conversation_id": "..."}` returns `{"reply": "..."}` |

## Common Tasks

**Add a scheme document:** copy the PDF into `data/` and restart. Only new files are processed. Use PDFs with a real text layer (PyPDF2 does not do OCR).

**Retrieve fewer chunks per question** (cheaper, slightly less context), in `app.py`:

```python
chroma_res = CHROMA_COLLECTION.query(query_texts=[user_message], n_results=4)
```

**Re-index one document:**

```python
from app import CHROMA_COLLECTION
CHROMA_COLLECTION.delete(where={"Source_file": "PRADHAN MANTRI KRISHI SINCHAYEE"})
```

```bash
sqlite3 chat_history.db "UPDATE source_pdfs SET ingestion_status=0, ingested_chunks=0 WHERE pdf_name LIKE 'PRADHAN MANTRI KRISHI%';"
```

**Rebuild the whole index** (needed after changing the embedding model or chunk settings):

```python
import sqlite3, chromadb
chromadb.PersistentClient().delete_collection("Schemes_collection_V3")
with sqlite3.connect("chat_history.db") as conn:
    conn.execute("DELETE FROM source_pdfs")
```

**Check ingestion status:**

```bash
sqlite3 chat_history.db "SELECT pdf_name, total_chunks, ingestion_status FROM source_pdfs;"
```

**Run with a production server:** the development server (`app.run()`) is not for production. Under a WSGI server such as Waitress or Gunicorn, background ingestion does not start automatically; run it once beforehand:

```bash
python -c "import app; app.pdf_reader.chunk_ingestion()"
```

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| Missing or invalid API key error | `.env` is missing or not next to `app.py`; add `GEMINI_API_KEY=...` and restart |
| Answers are generic or say details are unavailable | Indexing not finished or `chroma/` empty; check the console and the `source_pdfs` table |
| Rate-limit (quota) errors during indexing | Free-tier limit reached; wait and restart (indexing resumes) or use a paid key |
| `ModuleNotFoundError` | Virtual environment not active; activate it and run `pip install -r requirements.txt` |
| `Address already in use` | Change to `app.run(port=5001)` |
| Empty history or index after starting | The app was launched from another folder; start it from the project root |
| Reply language differs from the question (romanized Gujarati, for example) | Language detection of transliterated text is imperfect; rephrase or request the language explicitly |

Details of routing, retrieval and ingestion events are written to `app.log`.

## Cost

Costs come only from two Gemini models, billed per token (Google AI Studio list prices at the time of writing): `gemini-3.5-flash-lite` at US$0.30 per million input tokens and US$2.50 per million output tokens, and `gemini-embedding-001` at US$0.15 per million input tokens. Indexing all six documents costs about US$0.013 once. A typical scheme question costs roughly US$0.0016 (about ₹0.16). Prices change; see the [official pricing page](https://ai.google.dev/gemini-api/docs/pricing) and Section 4 of the technical documentation for the calculation method and examples.

## Known Limitations and Roadmap

Current limitations (details and fixes are in the technical documentation, Section 3.17):

- Conversation history is sent newest-first and the latest question is repeated; it should be oldest-first.
- Retrieval embeds only the latest message, so follow-ups without the scheme name may retrieve the wrong passages.
- Fixed-size character chunking; no page numbers or source citations in answers.
- No authentication or per-user isolation; Flask development server.
- No automated tests or evaluation set.

Planned improvements: history-aware query rewriting, hybrid (keyword + vector) search, source citations, batch embedding, streaming replies, voice input and output in regional languages, WhatsApp/SMS channels, and an evaluation harness.

## Documentation

The full technical documentation (AI fundamentals, architecture, data model, prompts, costing, developer guide) is available as `docs/UPAAY_AI_Technical_Documentation.pdf` (add the PDF to a `docs/` folder in the repository).

## Contributing

1. Fork the repository and create a branch (for example `feature/hybrid-search`).
2. Keep changes small and follow the existing logging and `try/except` style.
3. Test manually: a greeting, a scheme question, a non-English question, a page reload and deleting a chat.
4. Open a pull request describing the change and how it was tested.

Never commit secrets or runtime data. Make sure `.gitignore` includes:

```
.env
venv/
KissanVenv/
chroma/
chat_history.db
*.log
__pycache__/
```

If an API key is ever exposed, revoke it in Google AI Studio and create a new one.

## License

No license file is included yet. Add a `LICENSE` file (for example MIT) to state how others may use this project.
