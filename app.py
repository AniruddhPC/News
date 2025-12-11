import os
import json
import requests
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
PORT = 5000
DATA_FILE = os.path.join('data', 'preferences.json')
NEWS_API_KEY = os.getenv('NEWS_API_KEY')
NEWS_API_URL = "https://newsapi.org/v2/top-headlines"

# Default tags supported by News API
AVAILABLE_TAGS = [
    "business",
    "entertainment",
    "general",
    "health",
    "science",
    "sports",
    "technology"
]

def load_preferences():
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, 'r') as f:
            data = json.load(f)
            return data.get('tags', [])
    except Exception:
        return []

def save_preferences(tags):
    with open(DATA_FILE, 'w') as f:
        json.dump({"tags": tags}, f)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/tags', methods=['GET'])
def get_tags():
    return jsonify(AVAILABLE_TAGS)

@app.route('/api/preferences', methods=['GET'])
def get_preferences():
    return jsonify(load_preferences())

@app.route('/api/set-preferences', methods=['POST'])
def set_preferences():
    data = request.json
    tags = data.get('tags', [])
    # Validate tags
    valid_tags = [t for t in tags if t in AVAILABLE_TAGS]
    save_preferences(valid_tags)
    return jsonify({"status": "success", "tags": valid_tags})

@app.route('/api/news', methods=['GET'])
def get_news():
    tags = load_preferences()
    
    if not tags:
        # Default to general if no tags selected, or fetch top headlines without category
        params = {
            'country': 'us',
            'apiKey': NEWS_API_KEY
        }
        response = requests.get(NEWS_API_URL, params=params)
        if response.status_code != 200:
            return jsonify({"error": "Failed to fetch news"}), response.status_code
        return jsonify(response.json())

    # If tags exist, we can't fetch multiple categories in one request easily with standard endpoint
    # We will fetch for the first selected tag or iterate. 
    # Current API limitation: category param takes single value.
    # Strategy: Fetch for the *first* tag or combine results (careful with rate limits).
    # Better Strategy for 'Aggregator': Make separate requests or use 'q' for multiple keywords? 
    # 'category' is strict enum. Let's fetch for EACH selected category and combine, limiting results per category.
    
    combined_articles = []
    
    # Limit requests to avoid hitting rate limits too hard (Developer plan)
    # Just fetch top 3 tags max to be safe
    target_tags = tags[:3] 
    
    for tag in target_tags:
        params = {
            'country': 'us',
            'category': tag,
            'pageSize': 20, # Increased to 20 per category
            'apiKey': NEWS_API_KEY
        }
        try:
            resp = requests.get(NEWS_API_URL, params=params)
            if resp.status_code == 200:
                data = resp.json()
                articles = data.get('articles', [])
                # Add tag context to article if needed
                for art in articles:
                    art['tag'] = tag
                combined_articles.extend(articles)
        except Exception as e:
            print(f"Error fetching {tag}: {e}")

    # Deduplicate by title just in case
    unique_articles = {art['title']: art for art in combined_articles}.values()
    
    return jsonify({"status": "ok", "articles": list(unique_articles)})

if __name__ == '__main__':
    app.run(debug=True, port=PORT)
