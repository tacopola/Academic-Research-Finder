from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from scraper import fetch_arxiv, fetch_semantic_scholar, fetch_pubmed

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def fetch_all(query: str):
    all_results = []
    all_results.extend(fetch_arxiv(query))
    all_results.extend(fetch_semantic_scholar(query))
    all_results.extend(fetch_pubmed(query))
    
    return all_results

@app.get("/search")
def search_all(query: str):
    try:
        papers = fetch_all(query)
        return {"success": True, "count": len(papers), "data": papers}
    except Exception as e:
        return {"success": False, "error": str(e)}