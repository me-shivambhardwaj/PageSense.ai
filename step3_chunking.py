from pypdf import PdfReader

CHUNK_SIZE = 150  # words
OVERLAP = 30      # words shared with the previous chunk

reader = PdfReader("sample.pdf")
chunks = []

for page_number, page in enumerate(reader.pages, start=1):
    words = (page.extract_text() or "").split()
    for start in range(0, len(words), CHUNK_SIZE - OVERLAP):
        text = " ".join(words[start:start + CHUNK_SIZE])
        chunks.append({"page": page_number, "text": text})
        if start + CHUNK_SIZE >= len(words):
            break

print("Pages:", len(reader.pages))
print("Chunks:", len(chunks))

for chunk in chunks[:3]:
    print(f"\n--- page {chunk['page']} ---\n{chunk['text']}")