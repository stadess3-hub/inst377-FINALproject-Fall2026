
# CatMatch

## Project Description

CatMatch is a website that helps people find cat breeds that 
fit their lifestyle and preferences. Users can take a quiz, 
receive cat breed recommendations, learn about different breeds, 
and save their favorites.

## Purpose

We wanted to make it easier for people who are interested in 
getting a cat to find a breed that would be a good fit for them. 
Different breeds have different personalities, energy levels, 
and care needs.

## Target Audience

People interested in owning or adopting a cat and anyone who 
wants to learn more about different cat breeds.

## Target Browsers

Google Chrome, Safari, Firefox, and Microsoft Edge.

## Technologies Used

- HTML, CSS, and JavaScript
- Node.js and Express
- The Cat API
- Supabase
- Chart.js
- SweetAlert2
- GitHub and Vercel

## Group Members

- Feven Meshesha
- Surafeal Tadesse

## Project Links

GitHub: https://github.com/stadess3-hub/inst377-FINALproject-Fall2026

Vercel: https://inst377-finalproject-fall2026.vercel.app/ 

[Developer Manual](#developer-manual)

---

## Developer Manual

### Installation

1. Download or clone the repository.
2. Open the FinalProjectContent folder in VS Code.
3. Make sure Node.js and npm are installed.
4. Run `npm install` in the terminal.
5. Create a `.env` file using `.env.example` as a guide.
6. Add the required API and Supabase credentials.

Do not upload the `.env` file to GitHub.

### Running the Website

Run `npm start` in the terminal and open
http://localhost:3000 in your browser.

### Testing

Run `npm test` to test the backend.

### API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /api/health | Checks the server status |
| GET | /api/breeds | Gets cat breed information |
| GET | /api/breeds/search | Searches for a cat breed |
| GET | /api/images | Gets cat images |
| GET | /api/favorites | Gets saved breeds |
| POST | /api/favorites | Saves a favorite breed |
| DELETE | /api/favorites/:breedId | Removes a favorite breed |

### Known Limitations

- Favorites are shared between all users.
- Recommendations are based on general breed characteristics.
- CatMatch cannot guarantee that a breed is suitable for 
  someone with allergies.

### Future Improvements

In the future, we would like to add individual user accounts, 
more quiz questions, and more detailed breed comparisons.
