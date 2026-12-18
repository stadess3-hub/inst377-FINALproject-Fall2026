# CatMatch backend setup

The live Supabase project already contains the favorites table and three Row Level Security policies. Do not run favorites.sql again on that project. It is a reference for creating the table in a new project.

## Copy into your existing VS Code project

1. Stop any running Node server (Ctrl+C in the terminal).
2. Back up your existing index.js or commit your local work before replacing it. Verify that it is the initial starter server shown in our chat, not a partner's newer code.
3. Copy index.js, catmatch-helpers.js, backend.test.js, routes.test.js, favorites.sql and .env.example into the existing FinalProjectContent folder. Keep your existing package.json, package-lock.json, .gitignore, and node_modules. Do not replace them with anything from this archive.
4. In your VS Code terminal, from FinalProjectContent, run:

```powershell
Copy-Item .env.example .env
```

If .env already exists, don't overwrite it; add the missing variables manually.
5. Open .env in VS Code and replace the two placeholder keys. The Cat API key is your existing key; for Supabase use Project Settings > API Keys > Publishable key (or the legacy anon key). The project URL is already provided. Never use a service-role or secret Supabase key for this design.
6. Ensure .gitignore includes .env, .env.*, !.env.example, node_modules/ and .vercel/. Do not commit .env, even accidentally.

## Test the backend

Run these first:
```powershell
node --test backend.test.js routes.test.js
node index.js
```

In your browser visit:
- http://localhost:3000/api/health
- http://localhost:3000/api/breeds
- http://localhost:3000/api/breeds/search?q=siamese
- http://localhost:3000/api/images?limit=5
- http://localhost:3000/api/favorites (should say sign in; 401)

The first four should return JSON; the cat requests require a valid Cat API key.

## API map

| Method | Route | Purpose |
|---|---|---|
| GET | /api/health | Verify server is running |
| GET | /api/breeds | Retrieve all breeds |
| GET | /api/breeds/search?q=siamese | Search breed names |
| GET | /api/images?limit=5&breed_id=siam | Retrieve images; filter is optional |
| GET | /api/favorites | Retrieve only signed-in user's favorites |
| POST | /api/favorites | Save a favorite; JSON body below |
| DELETE | /api/favorites/siam | Delete a favorite by breed ID |

Example POST body: {"breed_id":"siam","breed_name":"Siamese","image_url":null}

## Sign-in and live database testing

Favorites require a Supabase Auth user access token. This is not the project API key. Add email/password sign-in in the frontend later, using Supabase's publishable key and URL. Once signed in, frontend fetch requests to favorites must send Authorization: Bearer <user access token>. Do not put credentials in source code or screenshots. The backend verifies the user using Supabase Auth; SQL policies allow a user to read, insert or delete only their own saved breeds. Duplicate saves return 409.

To finish live testing, create two test users in your own Supabase project using its Authentication page, sign in to each using a local test client or the future frontend, then make POST, GET and DELETE requests. Verify user B cannot see or delete user A's saved breed. Use a test record only. This archive includes automated Express tests using simulated Cat API and Supabase responses, not live credentialed end-to-end testing.

## GitHub and deployment

The remote repository was empty when inspected. Keep your local Git history. Review git status before committing; both partners should commit their own work. Use Vercel's FinalProjectContent root and configure CAT_API_KEY, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY as deployment environment variables. Vercel deployment and frontend integration are later phases; they have not yet been tested.

Quiz answers and allergy concerns are not saved yet. This phase covers favorites only. Don't label cats safe for allergies based on breed.
