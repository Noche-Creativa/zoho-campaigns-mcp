import type { Config } from "./config.js";
import { authMode } from "./config.js";
import type { HttpMethod } from "./catalog.js";

export type ParamValue = string | number | boolean | null | string[] | number[] | Record<string, unknown>;
export type Params = Record<string, ParamValue>;

interface TokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: string;
}

export interface RequestOptions {
  method: HttpMethod;
  path: string;
  params?: Params;
}

export class ZohoCampaignsClient {
  private cachedAccessToken?: string;
  private tokenExpiresAt = 0;

  constructor(
    private readonly config: Config,
    private readonly fetcher: typeof fetch = fetch
  ) {}

  private validatePath(path: string): void {
    if (!path.startsWith("/api/v1.1/") || path.includes("..") || path.includes("://")) {
      throw new Error("La ruta debe ser relativa y comenzar con /api/v1.1/.");
    }
  }

  private async refreshAccessToken(): Promise<string> {
    if (!this.config.clientId || !this.config.clientSecret || !this.config.refreshToken) {
      throw new Error("Faltan ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET o ZOHO_REFRESH_TOKEN.");
    }
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      refresh_token: this.config.refreshToken
    });
    const response = await this.fetcher(`${this.config.accountsBaseUrl}/oauth/v2/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body
    });
    const payload = (await response.json()) as TokenResponse;
    if (!response.ok || !payload.access_token) {
      throw new Error(`Zoho OAuth rechazó la renovación (${response.status}): ${payload.error ?? "respuesta sin access_token"}.`);
    }
    this.cachedAccessToken = payload.access_token;
    this.tokenExpiresAt = Date.now() + Math.max(60, (payload.expires_in ?? 3600) - 60) * 1000;
    return payload.access_token;
  }

  private async accessToken(forceRefresh = false): Promise<string> {
    if (authMode(this.config) === "refresh_token") {
      if (!forceRefresh && this.cachedAccessToken && Date.now() < this.tokenExpiresAt) return this.cachedAccessToken;
      return this.refreshAccessToken();
    }
    if (this.config.accessToken) return this.config.accessToken;
    throw new Error("No hay credenciales. Configure refresh token o ZOHO_ACCESS_TOKEN.");
  }

  private encode(params: Params = {}): URLSearchParams {
    const encoded = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;
      if (typeof value === "object") encoded.set(key, JSON.stringify(value));
      else encoded.set(key, String(value));
    }
    if (!encoded.has("resfmt")) encoded.set("resfmt", "JSON");
    return encoded;
  }

  async request<T = unknown>(options: RequestOptions, retryAuth = true): Promise<T> {
    this.validatePath(options.path);
    const token = await this.accessToken();
    const params = this.encode(options.params);
    const url = new URL(`${this.config.apiBaseUrl}${options.path}`);
    const init: RequestInit = {
      method: options.method,
      headers: { Authorization: `Zoho-oauthtoken ${token}` }
    };
    if (options.method === "GET" || options.method === "DELETE") url.search = params.toString();
    else {
      (init.headers as Record<string, string>)["content-type"] = "application/x-www-form-urlencoded";
      init.body = params;
    }

    const response = await this.fetcher(url, init);
    if (response.status === 401 && retryAuth && authMode(this.config) === "refresh_token") {
      await this.accessToken(true);
      return this.request<T>(options, false);
    }
    const text = await response.text();
    let payload: unknown = text;
    try { payload = text ? JSON.parse(text) : {}; } catch { /* Zoho también puede devolver XML/texto. */ }
    if (!response.ok) {
      throw new Error(`Zoho Campaigns respondió HTTP ${response.status}: ${typeof payload === "string" ? payload.slice(0, 1000) : JSON.stringify(payload)}`);
    }
    return payload as T;
  }
}
