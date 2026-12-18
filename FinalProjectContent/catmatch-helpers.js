function validBreedId(value) {
    return typeof value === "string" && /^[a-zA-Z0-9_-]{1,30}$/.test(value);
}

function validateFavorite(body) {
    if (!body || !validBreedId(body.breed_id) ||
        typeof body.breed_name !== "string" || !body.breed_name.trim() ||
        body.breed_name.trim().length > 150) return null;

    let image = null;
    if (body.image_url) {
        if (typeof body.image_url !== "string" || body.image_url.length > 2048) return null;
        try {
            const url = new URL(body.image_url);
            if (url.protocol !== "https:" || url.username || url.password) return null;
            image = url.href;
        } catch {
            return null;
        }
    }
    // Never accept a user_id from the browser.
    return { breed_id: body.breed_id, breed_name: body.breed_name.trim(), image_url: image };
}

function createCatApi(apiKey, fetchData = fetch) {
    return async function (path) {
        if (!apiKey) {
            throw Object.assign(new Error("Cat API key is missing."), { status: 503 });
        }
        let response;
        try {
            response = await fetchData("https://api.thecatapi.com/v1" + path, {
                headers: { "x-api-key": apiKey },
                signal: AbortSignal.timeout(10000)
            });
            if (!response.ok) throw new Error("Upstream request failed");
            return await response.json();
        } catch {
            throw Object.assign(new Error("Could not retrieve cat information. Try again later."), { status: 502 });
        }
    };
}

module.exports = { validBreedId, validateFavorite, createCatApi };
