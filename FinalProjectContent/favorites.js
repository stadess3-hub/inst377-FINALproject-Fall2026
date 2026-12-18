async function loadFavorites() {
    const container = document.getElementById('favorites-container');
    const message = document.getElementById('favorites-message');

    message.textContent = 'Loading favorites...';

    try {
        const response = await fetch('/api/favorites');

        if (!response.ok) {
            throw new Error('Unable to retrieve favorites');
        }

        const favorites = await response.json();

        container.innerHTML = '';

        if (favorites.length === 0) {
            message.textContent =
                'No favorite cat breeds have been saved yet.';
            return;
        }

        message.textContent = '';

        favorites.forEach(function(breed) {
            const card = document.createElement('div');
            card.className = 'breed-card';

            const name = document.createElement('h2');
            name.textContent = breed.breed_name;
            card.appendChild(name);

            if (breed.image_url) {
                const image = document.createElement('img');
                image.src = breed.image_url;
                image.alt = breed.breed_name;
                image.className = 'breed-image';
                card.appendChild(image);
            }

            const button = document.createElement('button');
            button.textContent = 'Remove';
            button.className = 'remove-button';

            button.addEventListener('click', function() {
                removeFavorite(breed.breed_id);
            });

            card.appendChild(button);
            container.appendChild(card);
        });

    } catch (error) {
        message.textContent = 'Unable to load favorites.';
        console.log(error);
    }
}

async function removeFavorite(breedId) {
    try {
        const response = await fetch(
            '/api/favorites/' + encodeURIComponent(breedId),
            {
                method: 'DELETE'
            }
        );

        if (!response.ok) {
            throw new Error('Unable to remove favorite');
        }

        loadFavorites();

    } catch (error) {
        document.getElementById('favorites-message').textContent =
            'Unable to remove favorite.';
        console.log(error);
    }
}

loadFavorites();
