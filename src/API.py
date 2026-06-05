import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai

from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel

# Declare our classes 
class EssayParameters(BaseModel):
    add_info: str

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

def simple_prompt(college_name: str):
    return 'Write an essay for a ' + college_name + ' applicant.'

def prompt_for_thinking_model(college_name:str, add_info: str):
    return """I know your approach may be to get a prospective student to think on their own, and I appreciate that. 
        But for the sake of this exercise(which is a cohesive AI workflow to iteratively enhance an essay), could you stick to a title and an essay? 
        Please and thank you. Write an essay for a """ + college_name + """ applicant. There may be additional information and if so, they will be 
        listed below. If not, please write the essay and bracket anything a user may need to put in. """ + add_info

@app.post('/create_essay/{college_name}')
def create_essay(college_name: str, ess_param: EssayParameters):
    # 3. Initialize the modern GenAI client
    client = genai.Client()

    # print(prompt_for_thinking_model(college_name, "Additional Info: " + ess_param.add_info))
    # print(ess_param.add_info)

    # 4. Request your essay using the correct modern model
    response = client.models.generate_content(
        model='gemini-3.1-flash-lite-preview',
        contents=prompt_for_thinking_model(college_name, ess_param.add_info)
    )

    # print("\n--- Gemini Response ---")
    # print(response.text)

    return response.text