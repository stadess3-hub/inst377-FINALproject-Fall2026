const quizAnswers = JSON.parse(
    sessionStorage.getItem("catmatchQuiz")
);

const resultsContainer = document.getElementById("results-container");
const resultsMessage = document.getElementById("results-message");
const allergyMessage = document.getElementById("allergy-message");


function calculateScore(breed) {

    let score = 0;

    const temperament = (breed.temperament || "").toLowerCase();
    const breedGroup = (breed.breed_group || "").toLowerCase();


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


    if (quizAnswers.children === "yes" &&
        breed.child_friendly >= 4) {
        score++;
    }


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
        displayChart(topMatches);

    } catch (error) {

        resultsMessage.textContent =
            "Unable to load cat breeds. Please try again.";

    }
}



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
            Swal.fire("Already Saved", "This breed is already saved!", "info");
        } else if (response.ok) {
            Swal.fire("Success", "Favorite saved successfully!", "success");
        } else {
            Swal.fire("Error", "Unable to save favorite.", "error");
        }

    } catch (error) {

        Swal.fire("Error", "Something went wrong.", "error");

    }
}

function displayChart(breeds) {

    if (typeof Chart === "undefined" || breeds.length === 0) {
        return;
    }

    document.getElementById("chart-container").hidden = false;

    new Chart(document.getElementById("match-chart"), {
        type: "bar",
        data: {
            labels: breeds.map(breed => breed.name),
            datasets: [{
                label: "Match Points",
                data: breeds.map(breed => calculateScore(breed)),
                backgroundColor: "#52796F"
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    suggestedMax: 4,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}
loadResults();