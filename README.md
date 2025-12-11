# DailyFeed - Personalized News Aggregator

A minimalist, personalized news aggregator built with Flask and Vanilla JS.

## Project Structure
```
PNA-2/
├── app.py                  # Flask Application Entry Point
├── requirements.txt        # Python Dependencies
├── .env                    # Environment Variables (API Key)
├── data/
│   └── preferences.json    # User preferences storage
├── static/
│   ├── css/
│   │   └── style.css       # Main Stylesheet
│   └── js/
│       └── app.js          # Frontend Logic
└── templates/
    └── index.html          # Main HTML Template
```

## Setup & Run Guide

### Prerequisites
- Python 3.8+
- pip (Python package manager)

### Installation
1.  **Clone/Open the project directory**:
    Open your terminal in `C:\Users\aniru\OneDrive\Desktop\PNA-2`.

2.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **API Key Configuration**:
    The `.env` file is already created with your key.
    ```
    NEWS_API_KEY=aa37e8dcf0ac40acaed1593978f9b7f8
    ```

### Running the Application
1.  **Start the Backend**:
    ```bash
    python app.py
    ```
    You should see output indicating the server is running on `http://127.0.0.1:5000`.

2.  **Open in Browser**:
    Navigate to [http://localhost:5000](http://localhost:5000).

### Usage
1.  **Select Topics**: Click on the tags (e.g., Technology, Sports) to toggle your interests.
2.  **View News**: The feed automatically updates to show top stories from your selected categories.
3.  **Read More**: Click on any article card to read the full story on the source website.

## Deployment
This app is ready for deployment on platforms like Render or Railway.
- **Render/Railway**: Connect your repository. The `requirements.txt` handles backend dependencies. You may need to add a `gunicorn` entry to requirements for production serving (`gunicorn app:app`).

## Future Enhancements
- **Search Functionality**: Add a search bar to filter news by keyword.
- **User Accounts**: Use SQLite/PostgreSQL to store preferences for multiple users.
- **Pagination**: Implement "Load More" button for infinite scrolling.
- **Better Caching**: Cache API responses in Redis to reduce API usage.
