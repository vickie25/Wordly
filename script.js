const form = document.getElementById('search-form');
const input = document.getElementById('word-input');
const results = document.getElementById('results');
const favoritesList = document.getElementById('favorites-list');

let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const word = input.value.trim().toLowerCase();
    if (!word) {
        displayError('Please enter a word to search.');
        return;
    }
    results.innerHTML = '<p>Loading...</p>';
    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Word not found. Please check the spelling and try again.');
            } else {
                throw new Error('Failed to fetch data. Please try again later.');
            }
        }
        const data = await response.json();
        displayResults(data[0]);
    } catch (error) {
        displayError(error.message);
    }
});

function displayResults(wordData) {
    const { word, phonetic, phonetics, meanings, origin } = wordData;
    let html = `<h2>${word}</h2>`;
    
    if (phonetic) {
        html += `<p><strong>Pronunciation:</strong> ${phonetic}</p>`;
    }
    
    const audio = phonetics.find(p => p.audio)?.audio;
    if (audio) {
        html += `<button id="play-audio">🔊 Play Pronunciation</button>`;
    }
    
    if (origin) {
        html += `<p><strong>Origin:</strong> ${origin}</p>`;
    }
    
    meanings.forEach(meaning => {
        html += `<h3>${meaning.partOfSpeech}</h3>`;
        meaning.definitions.forEach((def, index) => {
            html += `<div class="definition">`;
            html += `<p><strong>Definition ${index + 1}:</strong> ${def.definition}</p>`;
            if (def.example) {
                html += `<p><em>Example:</em> "${def.example}"</p>`;
            }
            if (def.synonyms && def.synonyms.length > 0) {
                html += `<p><strong>Synonyms:</strong> ${def.synonyms.join(', ')}</p>`;
            }
            if (def.antonyms && def.antonyms.length > 0) {
                html += `<p><strong>Antonyms:</strong> ${def.antonyms.join(', ')}</p>`;
            }
            html += `</div>`;
        });
    });
    
    if (!favorites.includes(word)) {
        html += `<button id="add-favorite">❤️ Add to Favorites</button>`;
    } else {
        html += `<p>This word is already in your favorites.</p>`;
    }
    
    results.innerHTML = html;
    
    // Add event listeners for dynamic elements
    const playBtn = document.getElementById('play-audio');
    if (playBtn) {
        playBtn.addEventListener('click', () => {
            const audioEl = new Audio(`https:${audio}`);
            audioEl.play().catch(e => {
                displayError('Unable to play audio. The audio source may not be available.');
            });
        });
    }
    
    const addFavBtn = document.getElementById('add-favorite');
    if (addFavBtn) {
        addFavBtn.addEventListener('click', () => {
            addToFavorites(word);
        });
    }
}

function displayError(message) {
    results.innerHTML = `<p class="error">${message}</p>`;
}

function addToFavorites(word) {
    if (!favorites.includes(word)) {
        favorites.push(word);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        updateFavorites();
        // Update the results to show it's added
        const addBtn = document.getElementById('add-favorite');
        if (addBtn) {
            addBtn.remove();
            results.innerHTML += `<p>This word has been added to your favorites.</p>`;
        }
    }
}

function updateFavorites() {
    favoritesList.innerHTML = favorites.map(word => 
        `<li>${word} <button onclick="removeFavorite('${word}')">Remove</button></li>`
    ).join('');
}

function removeFavorite(word) {
    favorites = favorites.filter(w => w !== word);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavorites();
}

// Make removeFavorite global for onclick
window.removeFavorite = removeFavorite;

// Initial load of favorites
updateFavorites();