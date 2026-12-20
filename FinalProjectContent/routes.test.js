const { test } = require("node:test");
const assert = require("node:assert/strict");

test("CatMatch API endpoints", async () => {
    let favorites = [];

    process.env.SUPABASE_URL = "https://example.invalid";
    process.env.SUPABASE_SECRET_KEY = "fake-secret-key";
    process.env.CAT_API_KEY = "fake-cat-key";

    const realFetch = global.fetch;

    global.fetch = async function (input, options = {}) {
        const url = new URL(String(input));
        const method = options.method || "GET";

        if (url.hostname === "api.thecatapi.com") {
            return Response.json([
                { id: "siam", name: "Siamese" }
            ]);
        }

        if (url.hostname === "example.invalid" &&
            url.pathname === "/rest/v1/shared_favorites") {

            if (method === "GET") {
                return Response.json(favorites);
            }

            if (method === "POST") {
                const favorite = JSON.parse(options.body);

                if (favorites.some(cat => cat.breed_id === favorite.breed_id)) {
                    return Response.json(
                        { code: "23505", message: "Duplicate favorite" },
                        { status: 409 }
                    );
                }

                favorites.push(favorite);

                return Response.json(favorite, { status: 201 });
            }

            if (method === "DELETE") {
                const breedId = url.searchParams.get("breed_id");

                favorites = favorites.filter(
                    cat => "eq." + cat.breed_id !== breedId
                );

                return Response.json([]);
            }
        }

        throw new Error("Unexpected API request");
    };

    let server;

    try {
        const app = require("./index");
        server = app.listen(0, "127.0.0.1");

        await new Promise(resolve => {
            server.once("listening", resolve);
        });

        const base = "http://127.0.0.1:" + server.address().port;

        
        let response = await realFetch(base + "/api/breeds");
        assert.equal(response.status, 200);

        
        response = await realFetch(base + "/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                breed_id: "siam",
                breed_name: "Siamese",
                image_url: null
            })
        });

        assert.equal(response.status, 201);

        response = await realFetch(base + "/api/favorites");
        assert.equal(response.status, 200);

        const saved = await response.json();
        assert.equal(saved.length, 1);
        assert.equal(saved[0].breed_name, "Siamese");

        response = await realFetch(base + "/api/favorites/siam", {
            method: "DELETE"
        });

        assert.equal(response.status, 200);

        response = await realFetch(base + "/api/favorites");
        assert.deepEqual(await response.json(), []);

    } finally {
        global.fetch = realFetch;

        if (server) {
            await new Promise(resolve => server.close(resolve));
        }
    }
});
