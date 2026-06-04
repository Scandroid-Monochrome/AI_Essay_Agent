import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai

from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

# 1. Properly locate and load the .env file from the root folder
root_dir = Path(__file__).resolve().parent.parent
env_path = root_dir / '.env'
load_dotenv(dotenv_path=env_path)

# 2. Verify the API key exists before calling the API
if not os.getenv("GEMINI_API_KEY"):
    raise ValueError("Missing GEMINI_API_KEY in your root .env file!")

app=FastAPI()

origins = [
    "http://localhost:3000", # Example for React/Next.js
    "http://localhost:4200",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins, # Use ["*"] to allow everything for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get('/college_essay/{college_name}')
def execute_query(college_name: str):
    # 3. Initialize the modern GenAI client
    client = genai.Client()

    # 4. Request your haiku using the correct modern model
    response = client.models.generate_content(
        model='gemini-2.5-flash-lite',
        contents='Write an essay for a ' + college_name + ' applicant.',
    )

    print("\n--- Gemini Response ---")
    # print(response.text)

    return response.text