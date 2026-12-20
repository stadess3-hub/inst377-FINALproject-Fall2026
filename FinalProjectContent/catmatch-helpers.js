function validBreedId(id) {
    return typeof id === "string" && /^[a-zA-Z0-9_-]{1,30}$/.test(id);
}

function validateFavorite(body) {
    if (!body || !validBreedId(body.breed_id)) {
        return null;
    }

    if (typeof body.breed_name !== "string") {
        return null;
    }

    const name = body.breed_name.trim();

    if (!name || name.length > 150) {
        return null;
    }

    let image = null;

    if (body.image_url) {
        try {
            if (typeof body.image_url !== "string" || body.image_url.length > 2048) {
                return null;
            }

            const url = new URL(body.image_url);

            if (url.protocol !== "https:" || url.username || url.password) {
                return null;
            }

            image = url.href;
        } catch {
            return null;
        }
    }

    return {
        breed_id: body.breed_id,
        breed_name: name,
        image_url: image
    };
}

function createCatApi(apiKey, fetchData = fetch) {
    return async function (path) {
        if (!apiKey) {
            const error = new Error("Cat API key is missing.");
            error.status = 503;
            throw error;
        }

        try {
            const response = await fetchData("https://api.thecatapi.com/v1" + path, {
                headers: { "x-api-key": apiKey },
                signal: AbortSignal.timeout(10000)
            });

            if (!response.ok) {
                throw new Error("Request failed");
            }

            return await response.json();

        } catch {
            const error = new Error("Could not retrieve cat information. Try again later.");
            error.status = 502;
            throw error;
        }
    };
}

module.exports = { validBreedId, validateFavorite, createCatApi };