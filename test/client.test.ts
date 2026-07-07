import test from "node:test";
import assert from "node:assert/strict";
import { ZohoCampaignsClient } from "../src/client.js";
import { loadConfig } from "../src/config.js";

test("envía GET con token sin exponerlo en query", async () => {
  let seenUrl = "";
  let seenAuth = "";
  const fetcher: typeof fetch = async (input, init) => {
    seenUrl = String(input);
    seenAuth = String((init?.headers as Record<string, string>).Authorization);
    return new Response(JSON.stringify({ status: "success" }), { status: 200, headers: { "content-type": "application/json" } });
  };
  const client = new ZohoCampaignsClient(loadConfig({ ZOHO_ACCESS_TOKEN: "secret-token" }), fetcher);
  await client.request({ method: "GET", path: "/api/v1.1/getmailinglists", params: { range: 10 } });
  assert.match(seenUrl, /range=10/);
  assert.doesNotMatch(seenUrl, /secret-token/);
  assert.equal(seenAuth, "Zoho-oauthtoken secret-token");
});

test("bloquea URLs externas y traversal", async () => {
  const client = new ZohoCampaignsClient(loadConfig({ ZOHO_ACCESS_TOKEN: "token" }));
  await assert.rejects(() => client.request({ method: "GET", path: "https://evil.test/api/v1.1/x" }), /ruta debe ser relativa/i);
  await assert.rejects(() => client.request({ method: "GET", path: "/api/v1.1/../secret" }), /ruta debe ser relativa/i);
});
