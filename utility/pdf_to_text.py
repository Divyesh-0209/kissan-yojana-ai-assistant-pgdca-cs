from PyPDF2 import PdfReader
from datetime import datetime
import logging, chromadb, os, time, config, sqlite3
from chromadb.utils.embedding_functions import GoogleGeminiEmbeddingFunction
from dotenv import load_dotenv
from concurrent.futures import ThreadPoolExecutor

load_dotenv()

logging.basicConfig(
    format="%(asctime)s %(name)s %(levelname)s %(message)s",
    level=logging.DEBUG,
    handlers=[logging.FileHandler("app.log")],
    force=True
)

DB_PATH = config.DB_PATH
MAX_RETRIES = 3
CHUNK_SIZE = 550
CHUNK_OVERLAP = 50
BATCH_LIMIT = 100

def pdf_to_text_extract(pdf_path):

    print("[INFO] Collecting PDFs and extracting text.")
    reader = PdfReader(pdf_path)
    document = ""
    for page in reader.pages:
        page_text = page.extract_text() or ""
        document += page_text + " "

    words = document.split()
    start_point = 0
    step = CHUNK_SIZE - CHUNK_OVERLAP
    chunks = []
    while start_point < len(words):
        chunk_words = words[start_point:start_point + CHUNK_SIZE]
        chunks.append(" ".join(chunk_words).strip())
        if start_point + CHUNK_SIZE >= len(words):
            break
        start_point += step

    if chunks:
        logging.log(level=20, msg="Pdf text extracted.")
        return chunks

def chroma_connection():
    chroma_client = chromadb.PersistentClient()
    return chroma_client

def chroma_collection():
    try:
        CHROMA_CLIENT = chroma_connection()

        COLLECTION = CHROMA_CLIENT.get_or_create_collection(
            name="Schemes_collection_V4",
            embedding_function=GoogleGeminiEmbeddingFunction(
                api_key_env_var="GEMINI_API_KEY",
                model_name="gemini-embedding-001",
            ),
            metadata={
                "description": "Collection of overlaping chunks from various Indian governmet farmer related schemes.",
                "created": str(datetime.now())
            }
        )

        if COLLECTION:
            return COLLECTION
        else:
            raise Exception("Chroma collection failed.")

    except Exception as e:
        print("ERROR:",e)

def chunk_ingestion():
    try:
        COLLECTION = chroma_collection()
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        for i, file in enumerate(os.listdir("data/")):
            if not os.path.isfile(f"data/{file}"):
                continue
            elif file.rsplit(".",2)[-1] != "pdf":
                continue
            else:
                cursor.execute("SELECT * from source_pdfs WHERE pdf_name = ? LIMIT 1",(file,))
                pdf = cursor.fetchone()

                doc_id = f"doc{i+1}"

                if not pdf:
                    cursor.execute("INSERT INTO source_pdfs (id, pdf_name) VALUES (?,?)", (doc_id,file,))
                    conn.commit()

                cursor.execute("SELECT ingestion_status from source_pdfs WHERE pdf_name = ? LIMIT 1", (file,))
                rows = cursor.fetchone()

                if rows[0] == 0:
                    print("[INFO] Processing document:",i+1)
                    chunks = pdf_to_text_extract(f"data/{file}")

                    cursor.execute("UPDATE source_pdfs SET total_chunks = ? WHERE id = ?", (len(chunks), doc_id, ))
                    conn.commit()

                    current_ids_in_collection = COLLECTION.get()["ids"]
                    
                    current_metadatas_in_collection = []
                    for d in COLLECTION.get()["metadatas"]:
                        current_metadatas_in_collection.append(str(d.keys()))

                    current_metadatas_in_collection=set(current_metadatas_in_collection)

                    for attempt in range(1, MAX_RETRIES + 1):
                        try:
                            print("[INFO] Uploading chunks into chrome collection. Attempt:",attempt)
                            chunk_count = 0
                            total_ingestions = 0

                            for j, chunk in enumerate(chunks):
                                if f"doc_{i}_chunk_{j+1}" not in current_ids_in_collection and file.rsplit(".",2)[0] not in current_metadatas_in_collection:
                                    chunk_count += 1
                                    if chunk_count >= 11:
                                        time.sleep(10)
                                        chunk_count = 0
                                    COLLECTION.upsert(
                                        ids=[f"doc_{i}_chunk_{j+1}"],
                                        documents=[chunk],
                                        metadatas=[{"Source_file": file.rsplit('.',2)[0]}],
                                    )
                                    total_ingestions+=1
                                else:
                                    continue
                            
                            cursor.execute("SELECT total_chunks, ingested_chunks from source_pdfs WHERE id = ? LIMIT 1",(doc_id,))
                            row = cursor.fetchone()
                            
                            cursor.execute("UPDATE source_pdfs SET ingested_chunks = ? WHERE id = ?",(row[1] + total_ingestions, doc_id,))
                            conn.commit()

                            if row[0] == total_ingestions + row[1]:
                                print("[INFO] Document processed:",i+1)  
                                cursor.execute("UPDATE source_pdfs SET ingestion_status = ? WHERE id = ?",(1,doc_id,))
                                conn.commit()
                                break

                        except Exception as e:
                            error_msg = str(e).lower()
                            # Check if it's the server disconnect or a transient timeout
                            if ("server disconnected" in error_msg or "failed to generate embeddings" in error_msg or "timeout" in error_msg) and 0<attempt<=MAX_RETRIES:
                                
                                wait_time = 2 ** attempt  # Exponential backoff: 2s, 4s, 8s, 16s...
                                print(f"[ERROR] Server disconnected on attempt {attempt} due to {e}. Retrying in {wait_time}s...")
                                logging.log(level=50, msg=f"Server disconnected on attempt {attempt} due to {e}. Retrying in {wait_time}s...")
                                time.sleep(wait_time)
                            else:
                                print("[ERROR] Error in upsertion (chunk_ingestion function):",e)
                                logging.log(level=50, msg=f"Error in upsertion (chunk_ingestion function): {e}")
                                break

    except Exception as e:
        print("[ERROR] Error in chunk ingestion (chunk_ingestion function):", e)
        logging.log(level=50, msg=f"Error in chunk ingestion (chunk_ingestion function): {e}")
    
    finally:
        conn.close()


executor = ThreadPoolExecutor(max_workers=1)

def start_chunk_ingestion():
    future = executor.submit(chunk_ingestion)
    print("[INFO] Executor initiated.")

    def ingestion_completed(future):
        try:
            future.result()
            print("\n[INFO] Chunk Ingestion Completed Successfully.")
            logging.log(level=20, msg=f"Chunk Ingestion Completed Successfully.")

        except Exception as e:
            print("\n[ERROR] Chunk Ingestion Failed:",e)
            logging.log(level=20, msg=f"Error in Chunk Ingestion: {e}")

        finally:
            executor.shutdown(wait=False)
            print("[INFO] Executor shutdown initiated.")

    future.add_done_callback(ingestion_completed)
