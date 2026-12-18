const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: require("path").join(__dirname, ".env") });

const { createCatApi, validateFavorite, validBreedId } = require("./catmatch-helpers");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "16kb" }));

app.get([
    "/index.html",
    "/about.html",
    "/help.html",
    "/quiz.html",
    "/results.html",
    "/favorites.html",
    "/style.css",
    "/home.js",
    "/quiz.js",
    "/results.js",
    "/favorites.js"
], (req, res) => {
    res.sendFile(req.path.substring(1), { root: __dirname });
});

const catApi = createCatApi(process.env.CAT_API_KEY);

app.get("/", (req, res) => {
    res.send("CatMatch backend is working!");
});

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

// Cat API key stays on the server. The browser only calls our API.
async function sendCatData(res, path) {
    try {
        res.json(await catApi(path));
    } catch (error) {
        res.status(error.status || 502).json({ error: error.message });
    }
}

app.get("/api/breeds", async (req, res) => {
    await sendCatData(res, "/breeds");
});

app.get("/api/breeds/search", async (req, res) => {
    const query = req.query.q;
    if (typeof query !== "string" || !query.trim() || query.length > 100) {
        return res.status(400).json({ error: "Enter a breed name." });
    }
    await sendCatData(res, "/breeds/search?q=" + encodeURIComponent(query.trim()));
});

app.get("/api/images", async (req, res) => {
    const limit = Number(req.query.limit || 5);
    const breed = req.query.breed_id;
    if (!Number.isInteger(limit) || limit < 1 || limit > 10 ||
        (breed !== undefined && !validBreedId(breed))) {
        return res.status(400).json({ error: "Use a limit from 1 to 10 and a valid breed ID." });
    }
    const params = new URLSearchParams({ limit: String(limit) });
    if (breed) params.set("breed_ids", breed);
    await sendCatData(res, "/images/search?" + params.toString());
});

// Each request uses the user's verified Supabase access token.
// Row Level Security also enforces ownership in the database.
async function requireUser(req, res, next) {
    const auth = req.get("Authorization") || "";
    const match = auth.match(/^Bearer (\S+)$/i);
    if (!match) return res.status(401).json({ error: "Sign in to use favorites." });
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) {
        return res.status(503).json({ error: "Database configuration is missing." });
    }
    try {
        const token = match[1];
        const supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_PUBLISHABLE_KEY,
            {
                global: { headers: { Authorization: "Bearer " + token } },
                auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
            }
        );
        const { data, error } = await supabase.auth.getUser(token);
        if (error || !data.user) return res.status(401).json({ error: "Invalid or expired session." });
        req.supabase = supabase;
        req.user = data.user;
        next();
    } catch {
        res.status(503).json({ error: "Unable to verify your session." });
    }
}

app.get("/api/favorites", requireUser, async (req, res) => {
    try {
        const { data, error } = await req.supabase.from("favorites")
            .select("breed_id, breed_name, image_url, created_at")
            .eq("user_id", req.user.id)
            .order("created_at", { ascending: false });
        if (error) throw error;
        res.json(data);
    } catch {
        res.status(500).json({ error: "Could not load favorites." });
    }
});

app.post("/api/favorites", requireUser, async (req, res) => {
    const favorite = validateFavorite(req.body);
    if (!favorite) return res.status(400).json({ error: "Provide a valid breed_id, breed_name and optional HTTPS image_url." });
    try {
        const { data, error } = await req.supabase.from("favorites")
            .insert({ ...favorite, user_id: req.user.id })
            .select("breed_id, breed_name, image_url, created_at")
            .single();
        if (error && error.code === "23505") {
            return res.status(409).json({ error: "This breed is already saved." });
        }
        if (error) throw error;
        res.status(201).json(data);
    } catch {
        res.status(500).json({ error: "Could not save favorite." });
    }
});

app.delete("/api/favorites/:breedId", requireUser, async (req, res) => {
    if (!validBreedId(req.params.breedId)) {
        return res.status(400).json({ error: "Invalid breed ID." });
    }
    try {
        const { data, error } = await req.supabase.from("favorites")
            .delete()
            .eq("user_id", req.user.id)
            .eq("breed_id", req.params.breedId)
            .select("breed_id");
        if (error) throw error;
        if (!data.length) return res.status(404).json({ error: "Favorite not found." });
        res.json({ message: "Favorite removed." });
    } catch {
        res.status(500).json({ error: "Could not remove favorite." });
    }
});

// Keep the app importable for tests and Vercel.
if (require.main === module && !process.env.VERCEL) {
    app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
}
module.exports = app;
