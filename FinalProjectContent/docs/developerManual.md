# CatMatch Backend Setup

## Technologies Used
- Node.js
- Express.js
- Supabase
- The Cat API
- HTML, CSS, and JavaScript

## Installation
1. Clone the GitHub repository.
2. Open the FinalProjectContent folder in VS Code.
3. Install the required dependencies:

```bash
npm install
```

4. Create a .env file using .env.example as a template.

Add the following environment variables:

```env
CAT_API_KEY=your_cat_api_key
SUPABASE_URL=your_supabase_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
PORT=3000
```

Never upload the actual .env file to GitHub.

## Database
CatMatch uses Supabase to store favorite cat breeds.

The database table is called shared_favorites.

| Column | Data Type |
|---|---|
| breed_id | text |
| breed_name | text |
| image_url | text |
| created_at | timestamptz |

The breed_id column is the primary key.

All website visitors share the same favorites list.
User accounts are not required.

The backend connects to Supabase using environment
variables. The secret key is not included in frontend code.

## Running the Application
Start the server:

```bash
npm start
```

Open http://localhost:3000/ in a web browser.

## Running Tests
```bash
npm test
```

The automated tests use simulated API and database data.

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Checks server status |
| GET | /api/breeds | Retrieves cat breeds |
| GET | /api/breeds/search?q=siamese | Searches for a breed |
| GET | /api/images?limit=1 | Retrieves cat images |
| GET | /api/favorites | Retrieves saved breeds |
| POST | /api/favorites | Saves a favorite breed |
| DELETE | /api/favorites/:breedId | Removes a favorite breed |

## Manual Testing
1. Open the homepage.
2. Complete the quiz.
3. View recommended cat breeds.
4. Save a favorite.
5. Open the Favorites page.
6. Remove a favorite.
7. Refresh the page to verify the changes.

## Known Limitations
- Favorites are shared between all website visitors.
- Recommendations are based on general breed characteristics.
- Breed recommendations cannot guarantee allergy suitability.
- API availability depends on external services.

## Future Improvements
- Individual user accounts.
- Personal favorites lists.
- More quiz questions.
- More detailed breed comparisons.
- Improved recommendation accuracy.

## Deployment
CatMatch will be deployed using Vercel.

The required environment variables must be configured
in the Vercel project settings before deployment.
