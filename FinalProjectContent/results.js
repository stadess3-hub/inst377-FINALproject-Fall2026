const quizAnswers = JSON.parse(
    sessionStorage.getItem("catmatchQuiz")
);

const resultsContainer = document.getElementById("results-container");
const resultsMessage = document.getElementById("results-message");
const allergyMessage = document.getElementById("allergy-message");


// Calculate how well a breed matches the user's answers
function calculateScore(breed) {

    let score = 0;

    const temperament = (breed.temperament || "").toLowerCase();
    const breedGroup = (breed.breed_group || "").toLowerCase();

    // Energy preference
    if (quizAnswers.energy === "low" &&
        /calm|quiet|relaxed|gentle/.test(temperament)) {
        score++;
    }

    if (quizAnswers.energy === "medium" &&
        /adaptable|easy going|balanced/.test(temperament)) {
        score++;
    }

    if (quizAnswers.energy === "high" &&
        /active|energetic|playful/.test(temperament)) {
        score++;
    }

    // Affection preference
    if (quizAnswers.affection === "low" &&
        temperament.includes("independent")) {
        score++;
    }

    if (quizAnswers.affection === "medium" &&
        /friendly|social/.test(temperament)) {
        score++;
    }

    if (quizAnswers.affection === "high" &&
        /affectionate|loving/.test(temperament)) {
        score++;
    }

    // Children preference, if the API provides this information
    if (quizAnswers.children === "yes" &&
        breed.child_friendly >= 4) {
        score++;
    }

    // Grooming preference
    if (quizAnswers.grooming === "low" &&
        breedGroup.includes("short-haired")) {
        score++;
    }

    if (quizAnswers.grooming === "medium" &&
        /short-haired|semi-longhaired/.test(breedGroup)) {
        score++;
    }

    return score;
}


// Retrieve cat breeds
async function loadResults() {

    if (!quizAnswers) {
        resultsMessage.textContent = "Please complete the quiz first.";
        return;
    }

    if (quizAnswers.allergies !== "no") {
        allergyMessage.textContent =
            "Please remember that breed recommendations cannot guarantee that a cat will be safe for someone with allergies.";
    }

    resultsMessage.textContent = "Loading your cat matches...";

    try {

        const response = await fetch("/api/breeds");

        if (!response.ok) {
            throw new Error("Unable to retrieve cat breeds.");
        }

        const breeds = await response.json();

        breeds.sort((a, b) => {
            return calculateScore(b) - calculateScore(a);
        });

        const topMatches = breeds.slice(0, 5);

        resultsMessage.textContent = "";

        topMatches.forEach(displayBreed);

    } catch (error) {

        resultsMessage.textContent =
            "Unable to load cat breeds. Please try again.";

    }
}


// Display each recommended breed
function displayBreed(breed) {

    const card = document.createElement("div");
    card.className = "breed-card";

    const name = document.createElement("h2");
    name.textContent = breed.name;

    if (breed.image && breed.image.url) {
        const image = document.createElement("img");
        image.className = "breed-image";
        image.src = breed.image.url;
        image.alt = breed.name;
        image.style.width = "250px";
        image.style.maxWidth = "100%";
        image.style.height = "200px";
        image.style.objectFit = "cover";
        
        card.appendChild(image);
    }

    const temperament = document.createElement("p");
    temperament.textContent = "Temperament: " + breed.temperament;

    const lifespan = document.createElement("p");
    lifespan.textContent = "Life span: " + breed.life_span + " years";

    const origin = document.createElement("p");
    origin.textContent = "Origin: " + breed.origin;

    const description = document.createElement("p");
    description.textContent = breed.description;

    const saveButton = document.createElement("button");
    saveButton.className = "button";
    saveButton.textContent = "Save Favorite";

    saveButton.addEventListener("click", function() {
        saveFavorite(breed);
    });

    card.appendChild(name);
    card.appendChild(temperament);
    card.appendChild(lifespan);
    card.appendChild(origin);
    card.appendChild(description);
    card.appendChild(saveButton);

    resultsContainer.appendChild(card);
}


// Save a breed to our database
async function saveFavorite(breed) {

    const favorite = {
        breed_id: breed.id,
        breed_name: breed.name,
        image_url: breed.image ? breed.image.url : null
    };

    try {

        const response = await fetch("/api/favorites", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(favorite)
        });

        if (response.status === 409) {
            alert("This breed is already saved!");
        } else if (response.ok) {
            alert("Favorite saved successfully!");
        } else {
            alert("Unable to save favorite.");
        }

    } catch (error) {

        alert("Something went wrong.");

    }
}

loadResults();