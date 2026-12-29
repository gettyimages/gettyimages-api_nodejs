const api = require("../gettyimages-api");
const nock = require("nock");
const test = require("ava");

test.beforeEach(() => {
    nock("https://authentication.gettyimages.com")
        .post("/oauth2/token", "client_id=apikey&client_secret=apisecret&grant_type=client_credentials")
        .reply(200, {
            access_token: "client_credentials_access_token",
            token_type: "Bearer",
            expires_in: 1800
        });
});

test("RequestError: A get request that fails at the network level rejects with the error", async t => {
    nock("https://api.gettyimages.com")
        .get("/v3/countries")
        .replyWithError(Object.assign(new Error("socket hang up"), { code: "ECONNRESET" }));
    var client = new api({ apiKey: "apikey", apiSecret: "apisecret" }, null);
    const err = await t.throwsAsync(() => client.countries().execute());
    t.is(err.code, "ECONNRESET");
});

test("RequestError: A put request that fails at the network level rejects with the error", async t => {
    nock("https://api.gettyimages.com")
        .put("/v3/boards/789?")
        .replyWithError(Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" }));
    var client = new api({ apiKey: "apikey", apiSecret: "apisecret" }, null);
    const err = await t.throwsAsync(() => client.customrequest().withRoute("boards/789").withMethod("put").withBody({ "name": "this board" }).execute());
    t.is(err.code, "ECONNREFUSED");
});
