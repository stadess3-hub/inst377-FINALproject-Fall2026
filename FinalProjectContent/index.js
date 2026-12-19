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
    res.sendFile("index.html", { root: __dirname });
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

// Connect to Supabase
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY
);

// Retrieve saved favorites
app.get("/api/favorites", async (req, res) => {

    const { data, error } = await supabase
        .from("shared_favorites")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        return res.status(500).json({
            error: "Could not load favorites."
        });
    }

    res.json(data);
});

// Save a favorite
app.post("/api/favorites", async (req, res) => {

    const favorite = validateFavorite(req.body);

    if (!favorite) {
        return res.status(400).json({
            error: "Invalid favorite information."
        });
    }

    const { data, error } = await supabase
        .from("shared_favorites")
        .insert(favorite)
        .select()
        .single();

    if (error && error.code === "23505") {
        return res.status(409).json({
            error: "This breed is already saved."
        });
    }

    if (error) {
        return res.status(500).json({
            error: "Could not save favorite."
        });
    }

    res.status(201).json(data);
});

// Remove a favorite
app.delete("/api/favorites/:breedId", async (req, res) => {

    if (!validBreedId(req.params.breedId)) {
        return res.status(400).json({
            error: "Invalid breed ID."
        });
    }

    const { error } = await supabase
        .from("shared_favorites")
        .delete()
        .eq("breed_id", req.params.breedId);

    if (error) {
    console.log("Supabase error:", error.code, error.message);

    return res.status(500).json({
        error: "Could not load favorites."
    });
}

    res.json({
        message: "Favorite removed."
    });
});

// Keep the app importable for tests and Vercel.
if (require.main === module && !process.env.VERCEL) {
    app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
}
module.exports = app;
