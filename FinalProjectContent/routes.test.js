// Tests use fake Cat API and Supabase responses, not real accounts or credentials.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

test("Express routes: cats, authentication and favorites", async () => {
    const rows = [];
    const user = { id: "11111111-1111-4111-8111-111111111111", email: "test@example.invalid" };
    const mockDb = http.createServer(async (req, res) => {
        res.setHeader("content-type", "application/json");
        const send = (status, value) => { res.writeHead(status); res.end(JSON.stringify(value)); };
        if (req.headers.authorization !== "Bearer fake-user-token") {
            return send(401, { message: "Invalid token" });
        }
        const url = new URL(req.url, "http://localhost");
        if (url.pathname === "/auth/v1/user") return send(200, user);
        if (url.pathname !== "/rest/v1/favorites") return send(404, {});
        if (req.method === "POST") {
            let body = "";
            for await (const chunk of req) body += chunk;
            const entry = JSON.parse(body);
            assert.equal(entry.user_id, user.id);
            if (rows.some(row => row.breed_id === entry.breed_id)) {
                return send(409, { code: "23505", message: "Duplicate" });
            }
            rows.push(entry);
            return send(201, entry);
        }
        assert.equal(url.searchParams.get("user_id"), "eq." + user.id);
        if (req.method === "GET") return send(200, rows);
        if (req.method === "DELETE") {
            const index = rows.findIndex(row => "eq." + row.breed_id === url.searchParams.get("breed_id"));
            return send(200, index === -1 ? [] : rows.splice(index, 1));
        }
        send(405, {});
    });
    await new Promise(resolve => mockDb.listen(0, "127.0.0.1", resolve));
    process.env.SUPABASE_URL = "http://127.0.0.1:" + mockDb.address().port;
    process.env.SUPABASE_PUBLISHABLE_KEY = "fake-publishable-key";
    process.env.CAT_API_KEY = "fake-cat-key";
    const realFetch = global.fetch;
    global.fetch = async (input, options) => {
        if (String(input).startsWith("https://api.thecatapi.com/v1")) {
            assert.equal(options.headers["x-api-key"], "fake-cat-key");
            return new Response(JSON.stringify([{ id: "siam", name: "Siamese" }]), { status: 200 });
        }
        return realFetch(input, options);
    };
    let server;
    try {
        const app = require("./index");
        server = app.listen(0, "127.0.0.1");
        await new Promise(resolve => server.once("listening", resolve));
        const base = "http://127.0.0.1:" + server.address().port;
        const request = (path, options) => realFetch(base + path, options);
        const auth = { Authorization: "Bearer fake-user-token", "Content-Type": "application/json" };
        assert.equal((await request("/api/health")).status, 200);
        assert.equal((await request("/api/breeds")).status, 200);
        assert.equal((await request("/api/breeds/search?q=siamese")).status, 200);
        assert.equal((await request("/api/breeds/search")).status, 400);
        assert.equal((await request("/api/images?limit=5&breed_id=siam")).status, 200);
        assert.equal((await request("/api/images?limit=99")).status, 400);
        assert.equal((await request("/api/favorites")).status, 401);
        assert.equal((await request("/api/favorites", { headers: { Authorization: "Bearer invalid" } })).status, 401);
        const body = JSON.stringify({ breed_id: "siam", breed_name: "Siamese", user_id: "forged" });
        assert.equal((await request("/api/favorites", { method: "POST", headers: auth, body })).status, 201);
        assert.equal((await request("/api/favorites", { method: "POST", headers: auth, body })).status, 409);
        const list = await (await request("/api/favorites", { headers: auth })).json();
        assert.equal(list.length, 1);
        assert.equal(list[0].breed_id, "siam");
        assert.equal((await request("/api/favorites/siam", { method: "DELETE", headers: auth })).status, 200);
        assert.equal((await request("/api/favorites/siam", { method: "DELETE", headers: auth })).status, 404);
        assert.deepEqual(await (await request("/api/favorites", { headers: auth })).json(), []);
    } finally {
        global.fetch = realFetch;
        if (server) await new Promise(resolve => server.close(resolve));
        await new Promise(resolve => mockDb.close(resolve));
    }
});
