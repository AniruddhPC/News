document.addEventListener('DOMContentLoaded', () => {
    const tagsContainer = document.getElementById('tags-container');
    const newsGrid = document.getElementById('news-grid');
    const loadingIndicator = document.getElementById('loading-indicator');
    const errorMessage = document.getElementById('error-message');

    let availableTags = [];
    let selectedTags = [];

    // Initialize
    init();

    async function init() {
        try {
            // Fetch available tags
            const tagsParams = await fetchAPI('/api/tags');
            availableTags = tagsParams;

            // Fetch user preferences
            const prefParams = await fetchAPI('/api/preferences');
            selectedTags = prefParams;

            renderTags();
            fetchNews();
        } catch (error) {
            console.error('Initialization error:', error);
            showError("Failed to load application data.");
        }
    }

    // API Helper
    async function fetchAPI(endpoint, options = {}) {
        const response = await fetch(endpoint, options);
        if (!response.ok) throw new Error(`API Error: ${response.status}`);
        return await response.json();
    }

    // Render Tags
    function renderTags() {
        tagsContainer.innerHTML = '';
        availableTags.forEach(tag => {
            const btn = document.createElement('div');
            btn.className = `tag ${selectedTags.includes(tag) ? 'selected' : ''}`;
            btn.textContent = tag;
            btn.onclick = () => toggleTag(tag);
            tagsContainer.appendChild(btn);
        });
    }

    // Toggle Tag Selection
    async function toggleTag(tag) {
        if (selectedTags.includes(tag)) {
            selectedTags = selectedTags.filter(t => t !== tag);
        } else {
            selectedTags.push(tag);
        }
        
        // Optimistic UI update
        renderTags();

        // Save preferences
        try {
            await fetchAPI('/api/set-preferences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tags: selectedTags })
            });
            // Refresh news
            fetchNews();
        } catch (error) {
            console.error('Error saving preferences:', error);
            showError("Failed to save preferences.");
        }
    }

    // Fetch and Render News
    async function fetchNews() {
        showLoading(true);
        showError(null); // Clear errors
        newsGrid.innerHTML = '';

        try {
            const data = await fetchAPI('/api/news');
            const articles = data.articles || [];

            if (articles.length === 0) {
                showError("No articles found for your interests. Try adding more tags!");
            } else {
                renderArticles(articles);
            }
        } catch (error) {
            console.error('Error fetching news:', error);
            showError("Unable to fetch latest news. Please check if your API key is valid or try again later.");
        } finally {
            showLoading(false);
        }
    }

    function renderArticles(articles) {
        newsGrid.innerHTML = articles.map(article => `
            <article class="news-card">
                <img src="${article.urlToImage || 'https://via.placeholder.com/400x200?text=No+Image'}" alt="News Image" class="card-image" onerror="this.src='https://via.placeholder.com/400x200?text=News'">
                <div class="card-content">
                    <div class="card-source">${article.source.name || 'Unknown Source'}</div>
                    <a href="${article.url}" target="_blank">
                        <h3 class="card-title">${article.title}</h3>
                    </a>
                    <p class="card-desc">${article.description || 'No description available.'}</p>
                    <div class="card-footer">
                        <a href="${article.url}" target="_blank" class="read-more">Read Full Story →</a>
                    </div>
                </div>
            </article>
        `).join('');
    }

    function showLoading(isLoading) {
        if (isLoading) {
            loadingIndicator.classList.remove('hidden');
        } else {
            loadingIndicator.classList.add('hidden');
        }
    }

    function showError(msg) {
        if (msg) {
            errorMessage.textContent = msg;
            errorMessage.classList.remove('hidden');
            newsGrid.innerHTML = '';
        } else {
            errorMessage.classList.add('hidden');
        }
    }
});
