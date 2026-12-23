import chromadb
from pypdf import PdfReader
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

chunks = []
for page_number, page in enumerate(PdfReader("sample.pdf").pages, start=1):
    words = (page.extract_text() or "").split()
    for start in range(0, len(words), 120):
        chunks.append({"page": page_number, "text": " ".join(words[start:start + 150])})
        if start + 150 >= len(words):
            break

db = chromadb.PersistentClient(path="chroma_db")
db.get_or_create_collection("sample")
db.delete_collection("sample")
collection = db.create_collection("sample", metadata={"hnsw:space": "cosine"})

texts = [c["text"] for c in chunks]
collection.add(
    ids=[str(i) for i in range(len(chunks))],
    documents=texts,
    embeddings=model.encode(texts).tolist(),
    metadatas=[{"page": c["page"]} for c in chunks],
)
print("Stored chunks:", collection.count())
