document.getElementById("quiz-form").addEventListener("submit", function(event) {
    event.preventDefault();

    const quizAnswers = {
        allergies: document.getElementById("allergies").value,
        energy: document.getElementById("energy").value,
        affection: document.getElementById("affection").value,
        children: document.getElementById("children").value,
        grooming: document.getElementById("grooming").value
    };

    sessionStorage.setItem("catmatchQuiz", JSON.stringify(quizAnswers));

    window.location.href = "results.html";
});