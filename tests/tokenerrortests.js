const api = require("../gettyimages-api");
const nock = require("nock");
const test = require("ava");

test.afterEach.always(() => {
    nock.cleanAll();
});

test("TokenError: A rejected token request rejects an API call with the status code", async t => {
    nock("https://authentication.gettyimages.com")
        .post("/oauth2/token")
        .reply(401, { error: "invalid_client" });
    var client = new api({ apiKey: "apikey", apiSecret: "wrong" }, null);
    const err = await t.throwsAsync(() => client.countries().execute());
    t.is(err.statusCode, 401);
});

test("TokenError: A token request that fails at the network level rejects an API call with the error", async t => {
    nock("https://authentication.gettyimages.com")
        .post("/oauth2/token")
        .replyWithError(Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" }));
    var client = new api({ apiKey: "apikey", apiSecret: "apisecret" }, null);
    const err = await t.throwsAsync(() => client.countries().execute());
    t.is(err.code, "ECONNREFUSED");
});

test("TokenError: getAccessToken rejects when the token request is rejected", async t => {
    nock("https://authentication.gettyimages.com")
        .post("/oauth2/token")
        .reply(401, { error: "invalid_client" });
    var client = new api({ apiKey: "apikey", apiSecret: "wrong" }, null);
    const err = await t.throwsAsync(() => client.getAccessToken());
    t.is(err.statusCode, 401);
});

test("TokenError: getAccessToken rejects when the refresh request fails at the network level", async t => {
    nock("https://authentication.gettyimages.com")
        .post("/oauth2/token")
        .replyWithError(Object.assign(new Error("socket hang up"), { code: "ECONNRESET" }));
    var client = new api({ apiKey: "apikey", apiSecret: "apisecret", refresh_token: "refreshtoken" }, null);
    const err = await t.throwsAsync(() => client.getAccessToken());
    t.is(err.code, "ECONNRESET");
});

test("TokenError: getAccessToken rejects when the refresh request is rejected", async t => {
    nock("https://authentication.gettyimages.com")
        .post("/oauth2/token")
        .reply(400, { error: "invalid_grant" });
    var client = new api({ apiKey: "apikey", apiSecret: "apisecret", refresh_token: "refreshtoken" }, null);
    const err = await t.throwsAsync(() => client.getAccessToken());
    t.is(err.statusCode, 400);
});
