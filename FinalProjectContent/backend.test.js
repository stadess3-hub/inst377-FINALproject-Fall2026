const { test } = require("node:test");
const assert = require("node:assert/strict");
const { validateFavorite, validBreedId, createCatApi } = require("./catmatch-helpers");

test("valid favorites discard forged user IDs", () => {
    assert.deepEqual(validateFavorite({
        breed_id: "siam", breed_name: " Siamese ", image_url: "https://example.com/cat.jpg", user_id: "another-user"
    }), { breed_id: "siam", breed_name: "Siamese", image_url: "https://example.com/cat.jpg" });
});

test("invalid input is rejected", () => {
    assert.equal(validBreedId("bad/name"), false);
    assert.equal(validateFavorite({ breed_id: "siam", breed_name: "" }), null);
    assert.equal(validateFavorite({ breed_id: "siam", breed_name: "Siamese", image_url: "javascript:alert(1)" }), null);
});

test("Cat API client sends key and returns data", async () => {
    const client = createCatApi("fake-key", async (url, options) => {
        assert.equal(url, "https://api.thecatapi.com/v1/breeds");
        assert.equal(options.headers["x-api-key"], "fake-key");
        return { ok: true, json: async () => [{ id: "siam", name: "Siamese" }] };
    });
    assert.deepEqual(await client("/breeds"), [{ id: "siam", name: "Siamese" }]);
});

test("missing key and upstream failure return safe errors", async () => {
    await assert.rejects(createCatApi("")("/breeds"), { status: 503 });
    await assert.rejects(createCatApi("fake", async () => ({ ok: false }))("/breeds"), { status: 502 });
});
