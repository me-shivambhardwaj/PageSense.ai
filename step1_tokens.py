from dotenv import load_dotenv
from groq import Groq

load_dotenv()      # reads .env
client = Groq()    # picks up GROQ_API_KEY

prompt = input("Ask something: ")

response = client.chat.completions.create(
    model="openai/gpt-oss-120b",
    messages=[{"role": "user", "content": prompt}],
)

print("\nAnswer:", response.choices[0].message.content)

usage = response.usage
print("\nCharacters in prompt:", len(prompt))
print("Input tokens: ", usage.prompt_tokens)
print("Output tokens:", usage.completion_tokens)
print("Total tokens: ", usage.total_tokens)