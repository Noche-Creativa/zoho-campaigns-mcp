const REGIONS = ["com", "eu", "in", "com.au", "jp", "ca", "sa"] as const;
export type ZohoRegion = (typeof REGIONS)[number];

export interface Config {
  region: ZohoRegion;
  apiBaseUrl: string;
  accountsBaseUrl: string;
  clientId?: string;
  clientSecret?: string;
  refreshToken?: string;
  accessToken?: string;
  maxAggregateContacts: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const region = (env.ZOHO_REGION ?? "com") as ZohoRegion;
  if (!REGIONS.includes(region)) {
    throw new Error(`ZOHO_REGION inválida. Use: ${REGIONS.join(", ")}.`);
  }

  const maxAggregateContacts = Number(env.ZOHO_MAX_AGGREGATE_CONTACTS ?? "5000");
  if (!Number.isSafeInteger(maxAggregateContacts) || maxAggregateContacts < 1 || maxAggregateContacts > 100000) {
    throw new Error("ZOHO_MAX_AGGREGATE_CONTACTS debe ser un entero entre 1 y 100000.");
  }

  return {
    region,
    apiBaseUrl: `https://campaigns.zoho.${region}`,
    accountsBaseUrl: `https://accounts.zoho.${region}`,
    clientId: env.ZOHO_CLIENT_ID,
    clientSecret: env.ZOHO_CLIENT_SECRET,
    refreshToken: env.ZOHO_REFRESH_TOKEN,
    accessToken: env.ZOHO_ACCESS_TOKEN,
    maxAggregateContacts
  };
}

export function authMode(config: Config): "refresh_token" | "access_token" | "missing" {
  if (config.clientId && config.clientSecret && config.refreshToken) return "refresh_token";
  if (config.accessToken) return "access_token";
  return "missing";
}
