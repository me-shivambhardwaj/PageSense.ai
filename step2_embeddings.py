from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer("all-MiniLM-L6-v2")

sentences = [
    "Employees get 20 days of paid leave every year.",
    "The office cafeteria serves lunch from 1 to 2 pm.",
    "Laptops must be returned on the last working day.",
    "Salary is credited on the first of each month.",
    "Staff can work from home two days a week.",
]

vectors = model.encode(sentences)
print("Shape:", vectors.shape)
print("First 5 numbers:", vectors[0][:5])

question = input("\nAsk something: ")
scores = util.cos_sim(model.encode(question), vectors)[0]

print()
for score, sentence in sorted(zip(scores.tolist(), sentences), reverse=True):
    print(f"{score:.3f}  {sentence}")