import test from "node:test";
import assert from "node:assert/strict";
import { authMode, loadConfig } from "../src/config.js";

test("construye dominios regionales", () => {
  const config = loadConfig({ ZOHO_REGION: "eu" });
  assert.equal(config.apiBaseUrl, "https://campaigns.zoho.eu");
  assert.equal(config.accountsBaseUrl, "https://accounts.zoho.eu");
});

test("detecta refresh token completo", () => {
  const config = loadConfig({ ZOHO_CLIENT_ID: "id", ZOHO_CLIENT_SECRET: "secret", ZOHO_REFRESH_TOKEN: "refresh" });
  assert.equal(authMode(config), "refresh_token");
});

test("rechaza regiones desconocidas", () => {
  assert.throws(() => loadConfig({ ZOHO_REGION: "invalid" }), /ZOHO_REGION inválida/);
});
