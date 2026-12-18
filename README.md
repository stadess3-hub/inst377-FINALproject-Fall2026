# inst377-FINALproject-Fall2026


# CatMatch

## Project Description

CatMatch is a website we created to help people find a cat breed 
that is right for them and their lifestyle. Users can take a quiz 
based on their preferences and receive recommendations for 
different cat breeds. They can also learn more about each breed 
and save the ones they are interested in.

## Information Problem

There are many different cat breeds, and it can be difficult for 
someone to know which breed would be a good fit for them. Each 
breed has different personality traits, energy levels, grooming 
needs, and other characteristics.

We wanted to create a website that makes this information easier 
to find and helps people narrow down their options.

## Target Audience

Our website is intended for people who are interested in owning 
or adopting a cat, as well as anyone who wants to learn more 
about different cat breeds.

## Target Browsers

Our website is mainly designed for desktop browsers such as 
Google Chrome, Safari, Microsoft Edge, and Firefox.

## Features

- A homepage that introduces CatMatch
- A quiz based on the user's lifestyle and preferences
- Cat breed recommendations based on quiz answers
- Information and pictures of different cat breeds
- The ability to save and remove favorite breeds
- An About and Help page

## Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- The Cat API
- Supabase
- GitHub
- Vercel

## Group Members and Responsibilities

### Feven Meshesha

- Home page
- About page
- Help page
- Favorites page
- CSS styling
- Home and Favorites JavaScript
- README documentation

### Surafeal Tadesse

- Quiz page
- Results page
- Recommendation logic
- Backend development
- Supabase database
- Backend testing
- Vercel deployment

## Project Links

GitHub: https://github.com/stadess3-hub/inst377-FINALproject-Fall2026

Vercel: To be added after deployment

[Developer Manual](#developer-manual)

---

# Developer Manual

## How to Install the Application

1. Clone or download the project from GitHub.
2. Open the project folder in VS Code.
3. Make sure Node.js and npm are installed.
4. Open the terminal in the folder containing package.json.
5. Run `npm install` to install the required dependencies.
6. Create a `.env` file and add the required API and Supabase 
   credentials using the variable names in the backend.

The `.env` file should not be uploaded to GitHub because it 
contains private information.

## How to Run the Application

After installing the dependencies, run `npm start` in the 
terminal to start the server.

Once the server is running, open http://localhost:3000 in 
your browser.

## API Endpoints

| Method |          Endpoint            |                 Description                  |
|--------|------------------------------|----------------------------------------------|
|--------|------------------------------|----------------------------------------------|
| GET    | /api/breeds                  | Gets information about different cat breeds. |
| GET    | /api/breeds/search?q=siamese | Searches for a specific cat breed.           |
| GET    | /api/images?limit=1          | Gets a cat image to display on the website.  |
| GET    | /api/favorites.              | Gets saved favorite cat breeds from Supabase.|
| POST   | /api/favorites               | Saves a cat breed to Supabase.               |
| DELETE | /api/favorites/:breedId      | Removes a saved cat breed.                   |

We used The Cat API to get information and pictures of different 
cat breeds. We used Supabase to store favorite cat breeds so 
users can view them again later.

## Testing

Backend tests can be run using `npm test` once the test script 
is configured.

The frontend can be tested by going through the different pages, 
completing the quiz, and checking that breeds can be saved and 
removed from the Favorites page.

## Known Limitations

One limitation of our website is that the recommendations are 
based on general information about each cat breed. Not every 
cat will have the same personality or characteristics as other 
cats of its breed.

We also cannot guarantee that a cat will be a good fit for 
someone with allergies.

The website currently uses a shared list of favorites instead 
of individual user accounts.

## Future Improvements

In the future, we would like to add more quiz questions, allow 
users to create their own accounts, and give users the option 
to compare different cat breeds. We could also include links to 
animal shelters for people who are interested in adopting a cat.
