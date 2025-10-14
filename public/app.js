// --- Configuration ---
// PROXY_URL is now absolute since it's called from all pages
const PROXY_URL = "http://localhost:3000/api/gemini-proxy";
let currentCategory = 'Book';
const API_KEY = "";

// --- DOM Element Variables (Global Access) ---
const userQueryInput = document.getElementById('user-query');
const resultsList = document.getElementById('recommendations-list');
const loadingIndicator = document.getElementById('loading-indicator');
const loadingTextElement = document.getElementById('loading-text');
const errorElement = document.getElementById('error-message');
const errorTextElement = document.getElementById('error-text');
const searchButton = document.getElementById('search-btn');

// Home Page Elements
const topicDiscoverySection = document.getElementById('topic-discovery');
const recentUpdatesSection = document.getElementById('recent-updates');
const heroSliderSection = document.getElementById('hero-slider');
const sliderTrack = document.getElementById('slider-track');
const sliderPagination = document.getElementById('slider-pagination');
const titleConceptInput = document.getElementById('title-concept-input');
const titleGeneratorOutput = document.getElementById('title-generator-output');
const titleGeneratorButton = document.getElementById('generate-title-btn');

let sliderAnimationFrame;
let currentSlide = 0;
let homeSliderScrollPosition = 0;
let continuousScrollInterval;

// --- Mock Data ---

// Helper function to generate themed placeholder images
function generateCoverURL(category, text, width = 200, height = 300) {
    let bgColor, textColor;
    if (category === 'Light Novel') {
        bgColor = '171010'; // Dark Red
        textColor = 'fca5a5'; // Light Red
    } else if (category === 'Academic Paper') {
        bgColor = '0a1a2e'; // Deep Blue
        textColor = '93c5fd'; // Light Blue
    } else { // Book
        bgColor = '321e00'; // Dark Gold
        textColor = 'facc15'; // Amber
    }
    return `https://placehold.co/${width}x${height}/${bgColor}/${textColor}?text=${encodeURIComponent(text.toUpperCase())}`;
}

const sliderData = [
    { id: 101, title: "The Sovereign's Ascent", category: "Light Novel", subtitle: "New World. New Cultivation. Infinite Power.", image: generateCoverURL('Light Novel', 'Ascent', 800, 320) },
    { id: 102, title: "Foundations of Neural Networks", category: "Academic Paper", subtitle: "Deep Learning Architectures and Their Mathematical Basis.", image: generateCoverURL('Academic Paper', 'NNET', 800, 320) },
    { id: 103, title: "Chronicles of the Star Forge", category: "Book", subtitle: "A sprawling Space Opera across three galaxies.", image: generateCoverURL('Book', 'STAR+FORGE', 800, 320) },
    { id: 104, title: "Ancient Artifacts and Modern History", category: "Book", subtitle: "The controversial link between relics and modern society.", image: generateCoverURL('Book', 'HISTORY', 800, 320) },
];

const popularTopics = [
    { title: "Epic Fantasy", query: "High Fantasy with complex magic systems", category: "Book", image: generateCoverURL('Book', 'FANTASY') },
    { title: "Xianxia/Cultivation", query: "Recently completed cultivation novels", category: "Light Novel", image: generateCoverURL('Light Novel', 'XIANXIA') },
    { title: "Hard Sci-Fi", query: "Best Hard Science Fiction novels", category: "Book", image: generateCoverURL('Book', 'SCI-FI') },
    { title: "AI Ethics", query: "Foundational academic papers on AI ethics and bias", category: "Academic Paper", image: generateCoverURL('Academic Paper', 'AI+ETHICS') },
    { title: "Psychological Thriller", query: "Intense Psychological Thriller books", category: "Book", image: generateCoverURL('Book', 'THRILLER') },
    { title: "Virtual Reality MMO", query: "Light novels about VR MMOs with unique systems", category: "Light Novel", image: generateCoverURL('Light Novel', 'VR+MMO') },
];

const recentUpdatesData = [
    { id: 201, title: "Transcendent Ascendancy: Vol. 12, Chapter 450", author_or_source: "Author: Divine Phoenix", category: "Light Novel", updated_time: "5 hours ago", summary: "The protagonist breakthroughs to the Nascent Soul stage and faces the Tribulation Lightning." },
    { id: 202, title: "The Socio-Economics of Decentralized Finance (DeFi) in Q3 2025", author_or_source: "Journal of Financial Technology", category: "Academic Paper", updated_time: "1 day ago", summary: "A comprehensive review of DeFi market volatility, regulatory hurdles, and adoption rates among institutional investors." },
    { id: 203, title: "The Martian Exodus: Chapter 3: The Red Sand", author_or_source: "Book: Elara Kade", category: "Book", updated_time: "2 days ago", summary: "Crew 7 discovers a massive subsurface cavern that might hold the key to sustaining the colony." },
];

const featuredCategoryLists = {
    'Book': [
        { title: "The Clockwork Heart", author: "Anya K.", image: generateCoverURL('Book', 'CLOCKWORK') },
        { title: "The Fifth Season", author: "N.K. Jemisin", image: generateCoverURL('Book', 'FIFTH+SEASON') },
        { title: "Dune", author: "Frank Herbert", image: generateCoverURL('Book', 'DUNE') },
        { title: "Sapiens", author: "Yuval Noah Harari", image: generateCoverURL('Book', 'SAPIENS') },
        { title: "The Silent Patient", author: "Alex Michaelides", image: generateCoverURL('Book', 'PATIENT') },
        { title: "Project Hail Mary", author: "Andy Weir", image: generateCoverURL('Book', 'HAIL+MARY') },
    ],
    'Academic Paper': [
        { title: "Quantum Computing Algorithms Review", author: "Zhang et al.", image: generateCoverURL('Academic Paper', 'QUANTUM') },
        { title: "Ethics of Generative AI", author: "M. A. S. O'Neil", image: generateCoverURL('Academic Paper', 'ETHICS+AI') },
        { title: "Astrobiology in the Exoplanet Era", author: "Dr. L. Chen", image: generateCoverURL('Academic Paper', 'ASTRO') },
        { title: "Blockchain Consensus Mechanisms", author: "R. Sharma", image: generateCoverURL('Academic Paper', 'BLOCKCHAIN') },
        { title: "Climate Modeling Accuracy", author: "J. P. Hansen", image: generateCoverURL('Academic Paper', 'CLIMATE') },
        { title: "Neuroplasticity and Learning", author: "E. Kandel", image: generateCoverURL('Academic Paper', 'NEURO') },
    ],
    'Light Novel': [
        { title: "Reincarnated as a Slime", author: "Fuse", image: generateCoverURL('Light Novel', 'SLIME') },
        { title: "Apotheosis", author: "A Thousand Li", image: generateCoverURL('Light Novel', 'APOTHEOSIS') },
        { title: "Lord of the Mysteries", author: "Cuttlefish", image: generateCoverURL('Light Novel', 'LORD+OF+M') },
        { title: "Solo Leveling", author: "Chugong", image: generateCoverURL('Light Novel', 'SOLO+LVL') },
        { title: "Coiling Dragon", author: "IET", image: generateCoverURL('Light Novel', 'COILING+DRAGON') },
        { title: "Mushoku Tensei", author: "Rifujin Magonote", image: generateCoverURL('Light Novel', 'MUSHOKU') },
    ]
};

// --- Utility Functions ---

function getQueryParams() {
    const params = {};
    const queryString = window.location.search.substring(1);
    const regex = /([^&=]+)=([^&]*)/g;
    let m;
    while (m = regex.exec(queryString)) {
        params[decodeURIComponent(m[1])] = decodeURIComponent(m[2]);
    }
    return params;
}

/**
 * Displays an error message to the user in the designated area (Home/Results Page).
 */
window.alertUser = function(message) {
    if (!errorTextElement || !errorElement || !resultsList) return;

    if (topicDiscoverySection) topicDiscoverySection.classList.remove('hidden');
    if (recentUpdatesSection) recentUpdatesSection.classList.remove('hidden');
    if (heroSliderSection) {
        heroSliderSection.classList.remove('hidden');
        window.startHomeSliderAutoScroll('slider-track');
    }

    if (message.includes("401") || message.includes("Proxy failed")) {
        errorTextElement.textContent = "Connection Error: Failed to reach the server. Make sure your Node.js proxy is running on http://localhost:3000 and the GEMINI_API_KEY in your .env file is correct.";
    } else {
        errorTextElement.textContent = message;
    }

    errorElement.classList.remove('hidden');
    resultsList.innerHTML = '';
}

function renderCitations(sources) {
    if (!sources || sources.length === 0) return '';
    let html = '<div class="mt-6 p-4 bg-gray-800 rounded-xl border border-gray-700">';
    html += '<p class="text-xs font-semibold text-gray-500 mb-2">Grounding Sources:</p>';
    html += '<ul class="text-xs space-y-1">';
    sources.forEach((source, index) => {
        html += `<li><a href="${source.uri}" target="_blank" class="text-amber-500 hover:text-amber-400 truncate block">(${index + 1}) ${source.title || 'Source'}</a></li>`;
    });
    html += '</ul></div>';
    return html;
}

function renderRecommendations(recommendations) {
    let html = '';
    recommendations.forEach((item) => {
        html += `
            <div class="bg-gray-800 border border-gray-700 p-6 rounded-xl shadow-xl hover:shadow-amber-500/10 transition-shadow duration-300">
                <span class="text-xs font-medium px-3 py-1 rounded-full text-gray-900 accent-bg">${item.category}</span>
                <h3 class="2xl font-bold text-gray-100 mt-3">${item.title}</h3>
                <p class="text-md text-gray-400 mt-1 italic">By: ${item.author_or_source}</p>
                <p class="text-gray-300 mt-4">${item.summary}</p>
            </div>
        `;
    });
    return html;
}

// --- LLM API FUNCTIONS ---

window.handleSearchSubmit = function() {
    const currentQueryInput = document.getElementById('user-query');
    if (!currentQueryInput) return;

    const query = currentQueryInput.value.trim();
    const category = currentCategory;

    if (!query) {
        window.alertUser('Please enter a topic to search for!');
        return;
    }

    window.location.href = `/results?query=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}`;
}

window.searchByTopic = function(query, category) {
    window.location.href = `/results?query=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}`;
}

window.searchForRecommendations = async function(query, category) {

    if (!resultsList || !loadingIndicator || !searchButton) return;

    currentCategory = category;

    // --- UI State Management ---
    errorElement.classList.add('hidden');
    resultsList.innerHTML = '';
    
    let loadingMessage = "The Dao of Reading is being searched...";
    if (currentCategory === 'Light Novel') {
        loadingMessage = "Consulting ancient scrolls and recent releases...";
    } else if (currentCategory === 'Academic Paper') {
        loadingMessage = "Analyzing the scholarly archives for knowledge...";
    } else {
        loadingMessage = "Searching the Grand Library for hidden gems...";
    }
    loadingTextElement.textContent = loadingMessage;

    loadingIndicator.classList.remove('hidden');
    searchButton.disabled = true;

    try {
        let systemPrompt = `You are a world-class librarian and literary expert. Your task is to provide exactly 3 grounded recommendations based on the user's query and the specified category: ${currentCategory}.`;

        if (currentCategory === 'Academic Paper') {
            systemPrompt += ' Focus on highly-cited, relevant, and recent academic research or scholarly articles. The "author_or_source" field should include the author(s) and the journal/publication name.';
        } else if (currentCategory === 'Light Novel') {
            systemPrompt += ' Focus on popular, well-regarded, and currently serialized or recently completed light novels. The "author_or_source" should be the author and/or publisher.';
        } else {
            systemPrompt += ' Focus on critically acclaimed and popular general interest books, fiction or non-fiction. The "author_or_source" should be the author.';
        }

        systemPrompt += ' The response MUST be a JSON array containing the recommendations, strictly following this structure: [{"title": "...", "author_or_source": "...", "category": "...", "summary": "..."}]. Do not include any introductory text, markdown formatting (like ```json), or text outside of the raw JSON array.';

        const userQuery = `Based on the topic "${query}", please recommend 3 relevant ${currentCategory}s.`;

        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            tools: [{ "google_search": {} }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };

        const maxRetries = 3;
        let response;
        for (let i = 0; i < maxRetries; i++) {
            try {
                response = await fetch(PROXY_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    break;
                } else if (response.status === 429 && i < maxRetries - 1) {
                    const delay = Math.pow(2, i) * 1000;
                    await new Promise(resolve => setTimeout(resolve, delay));
                } else {
                    const errorResponse = await response.json().catch(() => ({}));
                    throw new Error(errorResponse.details || errorResponse.error || `Proxy failed with status ${response.status}`);
                }
            } catch (e) {
                if (i === maxRetries - 1) throw e;
                const delay = Math.pow(2, i) * 1000;
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }

        if (!response || !response.ok) {
            throw new Error("Failed to get a successful response from the API after multiple retries.");
        }

        const result = await response.json();
        const candidate = result.candidates?.[0];

        if (!candidate || !candidate.content?.parts?.[0]?.text) {
            throw new Error("Invalid response structure received from the AI model.");
        }

        let jsonText = candidate.content.parts[0].text;
        let recommendations;

        // --- SUPER Robust JSON Extraction ---
        // Find the outermost JSON array structure and extract it
        const startIndex = jsonText.indexOf('[');
        const endIndex = jsonText.lastIndexOf(']');

        if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
            throw new Error("AI output could not be parsed as JSON. AI response did not contain a recognizable JSON array structure.");
        }

        jsonText = jsonText.substring(startIndex, endIndex + 1).trim();

        try {
            recommendations = JSON.parse(jsonText);
        } catch (e) {
            console.error("JSON Parse Error on Cleaned Text:", e);
            throw new Error("AI output could not be parsed as JSON. Please try again or refine your query.");
        }

        if (!Array.isArray(recommendations)) {
            if (recommendations && Object.values(recommendations).length === 1 && Array.isArray(Object.values(recommendations)[0])) {
                recommendations = Object.values(recommendations)[0];
            } else {
                throw new Error("AI response was not a valid list of recommendations.");
            }
        }

        let sources = [];
        const groundingMetadata = candidate.groundingMetadata;
        if (groundingMetadata && groundingMetadata.groundingAttributions) {
            sources = groundingMetadata.groundingAttributions
                .map(attribution => ({
                    uri: attribution.web?.uri,
                    title: attribution.web?.title,
                }))
                .filter(source => source.uri && source.title);
        }

        resultsList.innerHTML = renderRecommendations(recommendations) + renderCitations(sources);

    } catch (error) {
        console.error("Recommendation Error:", error);
        alertUser(`Could not fetch recommendations: ${error.message || 'An unknown error occurred.'}`);
    } finally {
        loadingIndicator.classList.add('hidden');
        searchButton.disabled = false;
    }
}

window.generateQuickSynopsis = async function(elementId, title, category) {
    const button = document.getElementById(`btn-${elementId}`);
    const synopsisDiv = document.getElementById(`synopsis-${elementId}`);

    if (!button || !synopsisDiv) return;

    if (synopsisDiv.classList.contains('hidden') === false) {
        synopsisDiv.classList.add('hidden');
        button.textContent = '✨ Get Synopsis';
        button.disabled = false;
        return;
    }

    synopsisDiv.innerHTML = '';
    synopsisDiv.classList.remove('hidden');
    button.disabled = true;
    button.textContent = `Generating Synopsis for ${category}...`;

    try {
        const systemPrompt = `You are a book marketing copywriter. Your goal is to write a short, exciting, three-sentence marketing blurb for the given title and category. Do not include titles, categories, or author names in the output. The response must be a plain text string, exactly three sentences long.`;
        const userQuery = `Write a short, three-sentence blurb for the ${category}: "${title}".`;

        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };

        const maxRetries = 3;
        let response;
        for (let i = 0; i < maxRetries; i++) {
            try {
                response = await fetch(PROXY_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    break;
                } else if (response.status === 429 && i < maxRetries - 1) {
                    const delay = Math.pow(2, i) * 1000;
                    await new Promise(resolve => setTimeout(resolve, delay));
                } else {
                    const errorResponse = await response.json().catch(() => ({}));
                    throw new Error(errorResponse.details || errorResponse.error || `Proxy failed with status ${response.status}`);
                }
            } catch (e) {
                if (i === maxRetries - 1) throw e;
                const delay = Math.pow(2, i) * 1000;
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }

        if (!response || !response.ok) {
            throw new Error("Failed to get a successful response from the API after multiple retries.");
        }

        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text || "Could not generate synopsis.";

        synopsisDiv.innerHTML = `<span class="font-bold text-yellow-400">Synopsis:</span> ${text}`;
        button.textContent = 'Hide Synopsis';

    } catch (error) {
        console.error("Synopsis Generation Error:", error);
        const errorMessage = error.message.includes('401')
            ? 'Authentication Error: Check your proxy server setup and API key in the .env file.'
            : `Failed to generate synopsis. (${error.message || 'Network error.'})`;

        synopsisDiv.innerHTML = `<span class="font-bold text-red-500">Error:</span> ${errorMessage}`;
        button.textContent = '✨ Get Synopsis';
    } finally {
        button.disabled = false;
    }
}

window.generateTitleIdea = async function() {
    titleGeneratorOutput.innerHTML = '';
    titleGeneratorButton.disabled = true;
    titleGeneratorButton.textContent = 'Generating Idea...';

    const concept = titleConceptInput.value.trim();
    if (!concept) {
        titleGeneratorOutput.innerHTML = `<span class="text-red-500">Please enter a concept first.</span>`;
        titleGeneratorButton.textContent = 'Spark a New Scroll Idea';
        titleGeneratorButton.disabled = false;
        return;
    }

    try {
        const category = currentCategory;
        const systemPrompt = `You are a creative director for a major publishing house specializing in ${category}. Your job is to take a simple concept and generate an enticing title and a short, powerful tagline (subtitle). The output MUST be a JSON object, strictly following this schema: {"title": "...", "tagline": "..."}. Do not include any text outside of the raw JSON object.`;
        const userQuery = `Concept: "${concept}". Generate a title and tagline appropriate for a ${category}.`;

        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };

        const maxRetries = 3;
        let response;
        for (let i = 0; i < maxRetries; i++) {
            try {
                response = await fetch(PROXY_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    break;
                } else if (response.status === 429 && i < maxRetries - 1) {
                    const delay = Math.pow(2, i) * 1000;
                    await new Promise(resolve => setTimeout(resolve, delay));
                } else {
                    const errorResponse = await response.json().catch(() => ({}));
                    throw new Error(errorResponse.details || errorResponse.error || `Proxy failed with status ${response.status}`);
                }
            } catch (e) {
                if (i === maxRetries - 1) throw e;
                const delay = Math.pow(2, i) * 1000;
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }

        if (!response || !response.ok) {
            throw new Error("Failed to get a successful response from the API after multiple retries.");
        }

        const result = await response.json();
        const jsonText = result.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!jsonText) throw new Error("Empty response from AI.");

        let parsedJson;

        try {
            // Find JSON object boundaries (robustly finds { to })
            const startIndex = jsonText.indexOf('{');
            const endIndex = jsonText.lastIndexOf('}');
            const cleanJsonText = jsonText.substring(startIndex, endIndex + 1).trim();

            parsedJson = JSON.parse(cleanJsonText);
        } catch (e) {
            console.error("JSON Parse Error:", e);
            throw new Error("AI output was not clean JSON. Try refining the concept.");
        }

        if (parsedJson.title && parsedJson.tagline) {
            titleGeneratorOutput.innerHTML = `
                <div class="space-y-1">
                    <p class="text-lg font-bold text-gray-100">${parsedJson.title}</p>
                    <p class="text-sm italic text-amber-500">${parsedJson.tagline}</p>
                </div>
            `;
        } else {
            throw new Error("Invalid JSON structure (missing 'title' or 'tagline').");
        }

    } catch (error) {
        console.error("Title Generation Error:", error);
        titleGeneratorOutput.innerHTML = `<span class="text-red-500">Error: ${error.message}</span>`;
    } finally {
        titleGeneratorButton.textContent = 'Spark a New Scroll Idea';
        titleGeneratorButton.disabled = false;
    }
}


// --- SLIDER/UI RENDERING LOGIC ---

// --- HOME PAGE SLIDER (Discrete Jumps with Animation) ---
function renderSlider() {
    if (!sliderTrack || !sliderPagination) return;

    let sliderHtml = sliderData.map(item => `
        <div class="slider-item relative h-full rounded-xl overflow-hidden"
             style="background-image: url('${item.image}'); background-size: cover; background-position: center;">
            <div class="slide-content absolute inset-0 bg-black/50 p-6 md:p-10 flex flex-col justify-end">
                <span class="text-sm font-medium px-3 py-1 rounded-full text-gray-900 accent-bg mb-2 w-fit">${item.category}</span>
                <h3 class="text-3xl font-bold text-white mb-3">${item.title}</h3>
                <p class="text-gray-300 italic mb-4">${item.subtitle}</p>

                <button onclick="generateQuickSynopsis('slider-${item.id}', '${item.title}', '${item.category}')"
                        id="btn-slider-${item.id}"
                        class="w-fit px-4 py-2 bg-yellow-600 text-white font-semibold rounded-lg hover:bg-yellow-700 transition">
                    ✨ Get Synopsis
                </button>
                <div id="synopsis-slider-${item.id}" class="mt-3 text-sm text-gray-200 bg-gray-900/70 p-3 rounded-lg hidden"></div>
            </div>
        </div>
    `).join('');

    sliderTrack.innerHTML = sliderHtml;

    let paginationHtml = sliderData.map((_, index) => `
        <button class="w-3 h-3 rounded-full transition-colors duration-300 hover:bg-amber-500"
                onclick="goToSlide(${index})"></button>
    `).join('');

    sliderPagination.innerHTML = paginationHtml;
    updatePagination(0);

    // Initial animation for the first slide
    document.querySelector('.slider-item:first-child .slide-content').classList.add('animate-fade-in-slide');
}

function updatePagination(index) {
    if (!sliderPagination) return;
    const dots = sliderPagination.querySelectorAll('button');
    dots.forEach((dot, i) => {
        dot.classList.remove('accent-bg', 'bg-gray-600');
        if (i === index) {
            dot.classList.add('accent-bg');
        } else {
            dot.classList.add('bg-gray-600');
        }
    });
}

window.goToSlide = function(index) {
    if (!sliderTrack || !sliderData.length) return;

    currentSlide = index;
    const scrollAmount = currentSlide * sliderTrack.clientWidth;
    sliderTrack.scrollLeft = scrollAmount;
    updatePagination(currentSlide);

    // Apply animation class to the current slide content
    const slideContents = document.querySelectorAll('.slide-content');
    slideContents.forEach(content => content.classList.remove('animate-fade-in-slide'));
    document.querySelector(`.slider-item:nth-child(${currentSlide + 1}) .slide-content`).classList.add('animate-fade-in-slide');

    // Restart auto-scroll after a short delay following manual interaction
    if (continuousScrollInterval) clearInterval(continuousScrollInterval);
    continuousScrollInterval = setInterval(nextSlide, 5000);
}

function nextSlide() {
    if (!sliderData.length || !sliderTrack) return;
    currentSlide = (currentSlide + 1) % sliderData.length;
    const scrollAmount = currentSlide * sliderTrack.clientWidth;
    sliderTrack.scrollLeft = scrollAmount;
    updatePagination(currentSlide);

    // Apply animation class to the current slide content
    const slideContents = document.querySelectorAll('.slide-content');
    slideContents.forEach(content => content.classList.remove('animate-fade-in-slide'));
    document.querySelector(`.slider-item:nth-child(${currentSlide + 1}) .slide-content`).classList.add('animate-fade-in-slide');
}

function startAutoScroll() {
    if (continuousScrollInterval) clearInterval(continuousScrollInterval);
    continuousScrollInterval = setInterval(nextSlide, 5000);
}


// --- FEATURED PAGE SLIDERS (Smooth Continuous Scroll) ---

function renderCategorySlider(category, data, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let itemsHtml = data.map(item => `
        <div class="slider-card bg-gray-800 border border-gray-700 rounded-xl overflow-hidden shadow-xl hover:shadow-amber-500/20 transition-shadow duration-300">
            <div class="h-48" style="background-image: url('${item.image}'); background-size: cover; background-position: center;"></div>
            <div class="p-4">
                <p class="text-sm font-bold text-gray-100 truncate">${item.title}</p>
                <p class="text-xs text-gray-400 mt-1 italic">${item.author}</p>
                <button onclick="generateQuickSynopsis('cat-${item.title.replace(/[^a-zA-Z0-9]/g, '')}', '${item.title}', '${category}')"
                        id="btn-cat-${item.title.replace(/[^a-zA-Z0-9]/g, '')}"
                        class="w-full mt-3 px-3 py-1 bg-yellow-600 text-gray-900 font-semibold text-xs rounded hover:bg-yellow-700 transition">
                    ✨ Get Synopsis
                </button>
                <div id="synopsis-cat-${item.title.replace(/[^a-zA-Z0-9]/g, '')}" class="mt-2 text-xs text-gray-200 bg-gray-900/70 p-2 rounded hidden"></div>
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <h2 class="text-3xl font-bold text-gray-200 category-title">${category}</h2>
        <div id="${containerId}-track" class="slider-track space-x-6">
            ${itemsHtml}
            <!-- Duplicate content for seamless looping -->
            ${itemsHtml}
        </div>
    `;

    startCategoryAutoScroll(`${containerId}-track`);
}

function startCategoryAutoScroll(containerId) {
    const track = document.getElementById(containerId);
    if (!track) return;

    const scrollSpeed = 0.5; // pixels per frame

    const animateScroll = () => {
        if (track.scrollLeft >= track.scrollWidth / 2) {
            // Reset scroll position to the start of the duplicated content
            track.scrollLeft = 0;
        }
        track.scrollLeft += scrollSpeed;
        track.scrollTimeout = requestAnimationFrame(animateScroll);
    };

    if (track.scrollTimeout) cancelAnimationFrame(track.scrollTimeout);
    track.scrollTimeout = requestAnimationFrame(animateScroll);

    // Stop scroll on hover for better UX
    track.addEventListener('mouseenter', () => cancelAnimationFrame(track.scrollTimeout));
    track.addEventListener('mouseleave', () => {
        if (track.scrollTimeout) cancelAnimationFrame(track.scrollTimeout);
        track.scrollTimeout = requestAnimationFrame(animateScroll);
    });
}

/**
 * Initializes UI components specific to the Featured Page.
 */
window.initializeFeaturedPage = function() {
    const contentArea = document.getElementById('featured-content-area');
    if (!contentArea) return;

    // Clear and re-render content dynamically
    contentArea.innerHTML = '';
    let categoryHtml = '';

    Object.keys(featuredCategoryLists).forEach(category => {
        const containerId = `${category.toLowerCase().replace(/\s/g, '-')}-slider-container`;
        categoryHtml += `<div id="${containerId}" class="mb-12"></div>`;
    });

    contentArea.innerHTML = categoryHtml;

    Object.keys(featuredCategoryLists).forEach(category => {
        const containerId = `${category.toLowerCase().replace(/\s/g, '-')}-slider-container`;
        renderCategorySlider(category, featuredCategoryLists[category], containerId);
    });
};


// --- INITIALIZATION ---

window.initializeHomePage = function() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    const topicGrid = document.getElementById('topic-grid');

    const setActiveButton = (category) => {
        categoryButtons.forEach(btn => {
            if (btn.dataset.category === category) {
                btn.classList.add('accent-bg', 'text-gray-900', 'shadow-md');
                btn.classList.remove('text-gray-300', 'hover:bg-gray-700');
            } else {
                btn.classList.remove('accent-bg', 'text-gray-900', 'shadow-md');
                btn.classList.add('text-gray-300', 'hover:bg-gray-700');
            }
        });
    };

    if (topicGrid) {
        topicGrid.innerHTML = popularTopics.map(topic => `
            <button onclick="searchByTopic('${topic.query}', '${topic.category}')"
                    class="topic-card focus:outline-none focus:ring-2 focus:ring-amber-500">
                <img src="${topic.image}" alt="Cover image for ${topic.title}" class="w-full h-full object-cover">
                <div class="card-overlay">
                    <p class="font-bold text-gray-100 text-sm md:text-md">${topic.title}</p>
                    <p class="text-xs text-gray-400 mt-1">${topic.category}</p>
                </div>
            </button>
        `).join('');
    }

    renderSlider();
    startAutoScroll();
    renderRecentUpdates();
    setActiveButton(currentCategory);

    if (searchButton) {
        searchButton.onclick = handleSearchSubmit;
    }

    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentCategory = btn.dataset.category;
            setActiveButton(currentCategory);
        });
    });
}

window.initializeResultsPage = function() {
    const params = getQueryParams();
    const query = params.query;
    const category = params.category || 'Book';

    if (userQueryInput) userQueryInput.value = query || '';
    currentCategory = category;

    const setActiveButton = (cat) => {
        document.querySelectorAll('.category-btn').forEach(btn => {
            if (btn.dataset.category === cat) {
                btn.classList.add('accent-bg', 'text-gray-900', 'shadow-md');
                btn.classList.remove('text-gray-300', 'hover:bg-gray-700');
            } else {
                btn.classList.remove('accent-bg', 'text-gray-900', 'shadow-md');
                btn.classList.add('text-gray-300', 'hover:bg-gray-700');
            }
        });
    };

    setActiveButton(currentCategory);

    if (query) {
        searchForRecommendations(query, category);
    }

    if (searchButton) {
        searchButton.onclick = handleSearchSubmit;
    }

    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentCategory = btn.dataset.category;
            setActiveButton(currentCategory);
        });
    });
}

function renderRecentUpdates() {
    const updatesList = document.getElementById('recent-updates-list');
    if (!updatesList) return;
    let html = '';
    recentUpdatesData.forEach((item) => {
        html += `
            <div class="bg-gray-800 border border-yellow-600/30 p-4 rounded-xl shadow-lg hover:shadow-yellow-500/10 transition-shadow duration-300">
                <div class="flex justify-between items-center mb-2">
                    <span class="text-xs font-bold px-3 py-1 rounded-full text-gray-900 bg-green-500">UPDATED</span>
                    <span class="text-xs text-gray-400 italic">${item.updated_time}</span>
                </div>
                <h3 class="text-xl font-bold text-gray-100">${item.title}</h3>
                <p class="text-sm text-gray-400 mt-1">${item.author_or_source} <span class="text-yellow-500">(${item.category})</span></p>
                <p class="text-gray-300 mt-3 text-sm line-clamp-2">${item.summary}</p>

                <div class="mt-4">
                    <button onclick="generateQuickSynopsis('recent-${item.id}', '${item.title}', '${item.category}')"
                            id="btn-recent-${item.id}"
                            class="w-full px-4 py-2 bg-yellow-600 text-white font-semibold rounded-lg hover:bg-yellow-700 transition">
                        ✨ Get Synopsis
                    </button>
                    <div id="synopsis-recent-${item.id}" class="mt-3 text-sm text-gray-200 bg-gray-900/70 p-3 rounded-lg hidden"></div>
                </div>
            </div>
        `;
    });
    updatesList.innerHTML = html;
}
