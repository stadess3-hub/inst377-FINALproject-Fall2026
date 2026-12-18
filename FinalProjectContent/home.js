
async function loadCatImage() {
    try {
        const response = await fetch('/api/images?limit=1');

        if (!response.ok) {
            throw new Error('Unable to retrieve cat image');
        }

        const images = await response.json();

        const catImage = document.getElementById('home-cat-image');

        if (images.length > 0 && images[0].url) {
            catImage.src = images[0].url;
            catImage.hidden = false;
        }

    } catch (error) {
        console.log('Error loading cat image:', error);
    }
}


loadCatImage();
