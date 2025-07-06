import requests
import feedparser
import requests
from bs4 import BeautifulSoup

def fetch_arxiv(query: str):
    url = f"http://export.arxiv.org/api/query?search_query=all:{query}&start=0&max_results=20"
    response = requests.get(url)
    feed = feedparser.parse(response.text)
    
    results = []
    for entry in feed.entries:
        results.append({
            "title": entry.title,
            "authors": [author.name for author in entry.authors],
            "summary": entry.summary,
            "link": entry.link,
            "published": entry.published,
            "company": "arXiv",
        })
    
    return results

def fetch_semantic_scholar(query: str):
    url = f"https://api.semanticscholar.org/graph/v1/paper/search?query={query}&limit=20&fields=title,authors,abstract,url"
    response = requests.get(url)
    data = response.json()
    
    results = []
    for paper in data.get("data", []):
        results.append({
            "title": paper.get("title"),
            "authors": [author.get("name") for author in paper.get("authors", [])],
            "summary": paper.get("abstract"),
            "link": paper.get("url"),
            "published": paper.get("year"),
            "company": "Semantic Scholar",
        })
    
    return results

def fetch_pubmed(query: str):
    search_url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term={query}&retmax=20"
    search_response = requests.get(search_url)
    search_soup = BeautifulSoup(search_response.text, "xml")
    ids = [id_tag.text for id_tag in search_soup.find_all("Id")]

    results = []
    for pubmed_id in ids:
        fetch_url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id={pubmed_id}&retmode=xml"
        fetch_response = requests.get(fetch_url)
        fetch_soup = BeautifulSoup(fetch_response.text, "lxml-xml")
        
        title = fetch_soup.find("ArticleTitle").text if fetch_soup.find("ArticleTitle") else ""
        abstract = fetch_soup.find("AbstractText").text if fetch_soup.find("AbstractText") else ""
        authors = [author.find("LastName").text for author in fetch_soup.find_all("Author") if author.find("LastName")]
        
        results.append({
            "title": title,
            "authors": authors,
            "summary": abstract,
            "link": f"https://pubmed.ncbi.nlm.nih.gov/{pubmed_id}/",
            "published": fetch_soup.find("PubDate").find("Year").text if fetch_soup.find("PubDate") else "",
            "company": "PubMed",
        })
    
    return results