document.addEventListener('DOMContentLoaded', () => {

    // Get references to the important parts of the HTML page
    const newsListContainer = document.getElementById('news-list-container');
    const newsDetailContainer = document.getElementById('news-detail-container');
    const newsDetailContent = document.getElementById('news-detail-content');
    const backButton = document.getElementById('back-button');
    const searchInput = document.getElementById('searchInput');
    const relatedNewsList = document.getElementById('related-news-list');

    let allNewsData = [];

    // FAKE NEWS API DATA
    const fakeApiData = [
        {
            id: 1,
            title: "Global Tech Giant 'Innovate Inc.' Launches New AI Chip",
            date: "2025-08-01",
            content: "Innovate Inc. today announced the release of its groundbreaking 'Quantum' AI chip, which promises to be 10 times faster than any existing processor. The launch event, held in Silicon Valley, drew thousands of tech enthusiasts. The company's CEO, Jane Doe, stated that this chip will revolutionize data centers and personal computing.",
            topics: ["artificial intelligence", "technology", "hardware"],
            entities: ["Innovate Inc.", "Jane Doe", "Silicon Valley"]
        },
        {
            id: 2,
            title: "Stock Markets React to 'Innovate Inc.' Announcement",
            date: "2025-08-01",
            content: "Following the major announcement from Innovate Inc., the company's stock surged by 15% in early trading. Analysts are optimistic about the future of the tech sector, with many suggesting a new wave of innovation is on the horizon. The NASDAQ index also saw a significant boost.",
            topics: ["finance", "stocks", "technology"],
            entities: ["Innovate Inc.", "NASDAQ"]
        },
        {
            id: 3,
            title: "New Environmental Regulations Pass in Europe",
            date: "2025-07-31",
            content: "The European Union has passed a sweeping set of new environmental regulations aimed at cutting carbon emissions by 50% by 2035. The new laws will affect everything from car manufacturing to energy production. Environmental groups have praised the move as a bold step forward.",
            topics: ["politics", "environment", "policy"],
            entities: ["European Union"]
        },
        {
            id: 4,
            title: "The Rise of AI in Modern Healthcare",
            date: "2025-07-30",
            content: "A new report highlights the growing impact of artificial intelligence in the healthcare industry. From diagnosing diseases to personalizing treatment plans, AI is helping doctors provide better care. The report suggests that AI could save the industry billions over the next decade.",
            topics: ["healthcare", "technology", "artificial intelligence"],
            entities: []
        }
    ];

    // Function to simulate fetching news from an API
    function fetchNews() {
        // adding fake loading
        setTimeout(() => {
            allNewsData = fakeApiData;
            displayNews(allNewsData);
        }, 500);
    }

    // show all the news articles on the main page
    function displayNews(newsArray) {
        newsListContainer.innerHTML = ''; // Clear the "loading..." message

        if (newsArray.length === 0) {
            newsListContainer.innerHTML = '<p>No news found matching your search.</p>';
            return;
        }



        // Create a new div for each article
        newsArray.forEach(article => {
            const articleElement = document.createElement('div');
            articleElement.className = 'news-item';
            articleElement.setAttribute('data-id', article.id); // Store the id so we know which one was clicked

            // Create the HTML content for the article summary
            let topicsHTML = article.topics.map(topic => `<span class="tag topic">${topic}</span>`).join('');
            let entitiesHTML = article.entities.map(entity => `<span class="tag entity">${entity}</span>`).join('');

            articleElement.innerHTML = `
                <h2>${article.title}</h2>
                <p class="date">${article.date}</p>
                <div class="tags-container">
                    <strong>Topics:</strong> ${topicsHTML || 'None'}
                </div>
                <div class="tags-container">
                    <strong>Entities:</strong> ${entitiesHTML || 'None'}
                </div>
            `;

            // Add a click listener to each article to view details
            articleElement.addEventListener('click', () => viewNewsDetail(article.id));

            newsListContainer.appendChild(articleElement);
        });
    }

    // Function to show the detailed view of a single article
    function viewNewsDetail(articleId) {
        // Find the article that was clicked from our data
        const article = allNewsData.find(item => item.id === articleId);

        // Fill the detail section with the article's full content
        newsDetailContent.innerHTML = `
            <h1>${article.title}</h1>
            <p class="date">${article.date}</p>
            <p>${article.content}</p>
        `;

        // Show the detail view and hide the main list
        newsListContainer.classList.add('hidden');
        newsDetailContainer.classList.remove('hidden');

        // Find and display related news
        displayRelatedNews(article);
    }

    // Function to find and display news related to the current article
    function displayRelatedNews(currentArticle) {
        relatedNewsList.innerHTML = ''; // Clear previous related news

        const relatedArticles = allNewsData
            .filter(article => article.id !== currentArticle.id) // Exclude the current article itself
            .map(article => {
                // Find how many topics and entities are shared
                const commonTopics = article.topics.filter(topic => currentArticle.topics.includes(topic));
                const commonEntities = article.entities.filter(entity => currentArticle.entities.includes(entity));
                const score = commonTopics.length + commonEntities.length; // Simple scoring system
                return { ...article, score: score };
            })
            .filter(article => article.score > 0) // Only include articles with at least one match
            .sort((a, b) => b.score - a.score); // Sort by the highest score

        if (relatedArticles.length > 0) {
            displayNews.call({ appendChild: (child) => relatedNewsList.appendChild(child) }, relatedArticles.slice(0, 2)); // Display top 2 related
        } else {
            relatedNewsList.innerHTML = '<p>No related news found.</p>';
        }
    }

    // Function to handle the search logic
    function handleSearch() {
        const searchText = searchInput.value.toLowerCase(); // Get the search text and make it lowercase

        // Filter the news based on the search text
        const filteredNews = allNewsData.filter(article => {
            const titleMatch = article.title.toLowerCase().includes(searchText);
            const topicMatch = article.topics.some(topic => topic.toLowerCase().includes(searchText));
            const entityMatch = article.entities.some(entity => entity.toLowerCase().includes(searchText));
            return titleMatch || topicMatch || entityMatch;
        });

        displayNews(filteredNews); // Display only the filtered news
    }

    // --- EVENT LISTENERS ---

    // Listen for when the user types in the search box
    searchInput.addEventListener('input', handleSearch);

    // Listen for clicks on the "back" button
    backButton.addEventListener('click', () => {
        // Hide the detail view and show the main list again
        newsDetailContainer.classList.add('hidden');
        newsListContainer.classList.remove('hidden');
    });

    fetchNews(); // Start the app by fetching the news
});
