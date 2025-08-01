// // Wait for the HTML page to be fully loaded before running the script
// document.addEventListener('DOMContentLoaded', () => {

    // Get references to the important parts of the HTML page
    const newsListContainer = document.getElementById('news-list-container');
    const newsDetailContainer = document.getElementById('news-detail-container');
    const newsDetailContent = document.getElementById('news-detail-content');
    const backButton = document.getElementById('back-button');
    const searchInput = document.getElementById('searchInput');
    const relatedNewsList = document.getElementById('related-news-list');

    let allNewsData = []; 

    //extracts common keywords
    function extractKeywords(content) {
        // A list of common words to ignore.
        const stopWords = ['a', 'an', 'the', 'in', 'on', 'is', 'of', 'to', 'and', 'for', 'with', 'it', 'as', 'by', 'its', 'from', 'that', 'this'];
        
        // --- Topic Extraction ---
        // Find the most common words to use as topics.
        const words = content.toLowerCase().replace(/[.,]/g, '').split(/\s+/);
        const wordFrequencies = {};
        
        for (const word of words) {
            if (!stopWords.includes(word) && word.length > 4) {
                wordFrequencies[word] = (wordFrequencies[word] || 0) + 1;
            }
        }
        
        const sortedTopics = Object.keys(wordFrequencies).sort((a, b) => wordFrequencies[b] - wordFrequencies[a]);
        const topics = sortedTopics.slice(0, 3); // Get the top 3 words as topics

        // --- Entity Extraction (a simple method) ---
        // Find capitalized words that are not at the start of a sentence.
        const allWords = content.replace(/[\.,]/g, '').split(/\s+/);
        const entities = [];
        for (let i = 0; i < allWords.length; i++) {
            const word = allWords[i];
            // Check if the word is capitalized and not a stop word.
            if (word.length > 2 && word[0] === word[0].toUpperCase() && word[1] !== word[1].toUpperCase() && !stopWords.includes(word.toLowerCase())) {
                // A simple check to avoid including words at the beginning of a sentence
                if (i === 0 || !allWords[i-1].endsWith('.')) {
                   if (!entities.includes(word)) {
                       entities.push(word);
                   }
                }
            }
        }

        return { topics, entities };
    }

    // Function to fetch news from the JSON file
    function fetchNews() {
        fetch('news.json') // Fetch the local JSON file
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json(); // Convert the response to JSON
            })
            .then(data => {
                // Now we process the data to add an empty keywords property to each article
                allNewsData = data.map(article => ({ ...article, keywords: null }));
                displayNews(allNewsData); // Show the news once we have it
            })
            .catch(error => {
                console.error("Error fetching news:", error);
                newsListContainer.innerHTML = '<p>Sorry, could not load news. Make sure the news.json file is in the same folder.</p>';
            });
    }

    // Function to show all the news articles on the main page
function displayNews(newsArray, container = newsListContainer) {
    container.innerHTML = ''; // Clear previous content or "loading..." message

    if (newsArray.length === 0) {
        container.innerHTML = '<p class="text-center text-slate-500">No news found.</p>';
        return;
    }

    // Get the template from the HTML
    const template = document.getElementById('news-item-template');

    newsArray.forEach(article => {
        // Clone the template content
        const articleElement = template.content.cloneNode(true);
        const card = articleElement.querySelector('.news-item');
        
        // Set the article ID
        card.setAttribute('data-id', article.id);

        // Populate the template with data
        card.querySelector('h2').textContent = article.title;
        card.querySelector('.date').textContent = article.date;

        // Add click listener
        card.addEventListener('click', () => viewNewsDetail(article.id));
        
        container.appendChild(articleElement);
    });
}

    // Function to show the detailed view of a single article
    function viewNewsDetail(articleId) {
        const article = allNewsData.find(item => item.id === articleId);

        newsDetailContent.innerHTML = `
            <h1>${article.title}</h1>
            <p class="date">${article.date}</p>
            <p>${article.content}</p>
            <div id="dynamic-tags-container"></div>
        `;

        newsListContainer.classList.add('hidden');
        newsDetailContainer.classList.remove('hidden');
        
        // process the content to find keywords and related news
        // This simulates doing the "AI" work on demand
        setTimeout(() => {
            // Process the current article if it hasn't been processed yet
            if (!article.keywords) {
                article.keywords = extractKeywords(article.content);
            }
            
            // Display the extracted keywords for the current article
            const dynamicTagsContainer = document.getElementById('dynamic-tags-container');
            let topicsHTML = article.keywords.topics.map(topic => `<span class="tag topic">${topic}</span>`).join('');
            let entitiesHTML = article.keywords.entities.map(entity => `<span class="tag entity">${entity}</span>`).join('');
            dynamicTagsContainer.innerHTML = `
                <div class="tags-container"><strong>Topics:</strong> ${topicsHTML || 'None'}</div>
                <div class="tags-container"><strong>Entities:</strong> ${entitiesHTML || 'None'}</div>
            `;
            
            displayRelatedNews(article);
        }, 100);
    }
    
    // Function to find and display news related to the current article
    function displayRelatedNews(currentArticle) {
        relatedNewsList.innerHTML = ''; 
        
        // Ensure the current article has been processed
        if (!currentArticle.keywords) {
             currentArticle.keywords = extractKeywords(currentArticle.content);
        }
        
        const relatedArticles = allNewsData
            .filter(article => article.id !== currentArticle.id)
            .map(article => {
                // Process each other article to find its keywords for comparison
                if (!article.keywords) {
                    article.keywords = extractKeywords(article.content);
                }
                
                const commonTopics = article.keywords.topics.filter(topic => currentArticle.keywords.topics.includes(topic));
                const commonEntities = article.keywords.entities.filter(entity => currentArticle.keywords.entities.includes(entity));
                const score = commonTopics.length + commonEntities.length;
                return { ...article, score: score };
            })
            .filter(article => article.score > 0)
            .sort((a, b) => b.score - a.score);

        if (relatedArticles.length > 0) {
            // Use the displayNews function to show the related articles
            displayNews(relatedArticles.slice(0, 2), relatedNewsList); 
        } else {
            relatedNewsList.innerHTML = '<p>No related news found.</p>';
        }
    }

    // Function to handle the search logic
    function handleSearch() {
        const searchText = searchInput.value.toLowerCase();
        
        const filteredNews = allNewsData.filter(article => {
            // Search in title and content
            return article.title.toLowerCase().includes(searchText) || article.content.toLowerCase().includes(searchText);
        });

        displayNews(filteredNews);
    }

    searchInput.addEventListener('input', handleSearch);

    backButton.addEventListener('click', () => {
        newsDetailContainer.classList.add('hidden');
        newsListContainer.classList.remove('hidden');
        // We also reset the search to show all articles again
        searchInput.value = '';
        displayNews(allNewsData);
    });

    fetchNews();
// });
