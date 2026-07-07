#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { authMode, loadConfig } from "./config.js";
import { operationMap, operations, type HttpMethod } from "./catalog.js";
import { ZohoCampaignsClient, type Params } from "./client.js";

const config = loadConfig();
const client = new ZohoCampaignsClient(config);
const CONFIRM = "CONFIRMAR_ACCION_DESTRUCTIVA";

const server = new McpServer(
  { name: "zoho-campaigns-mcp", version: "1.0.0" },
  {
    instructions: "MCP para Zoho Campaigns API v1.1. Los contactos bounced/devueltos no se pueden eliminar según Zoho; consúltalos o expórtalos. Nunca afirmes que se eliminó un contacto si Zoho no lo confirmó. Para acciones destructivas pide confirmación explícita. Respeta límites: normalmente 500 llamadas/5 min y bloqueo de 30 min."
  }
);

const ok = (value: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] });
const fail = (error: unknown) => ({ isError: true, content: [{ type: "text" as const, text: error instanceof Error ? error.message : String(error) }] });
const run = async (fn: () => Promise<unknown>) => { try { return ok(await fn()); } catch (error) { return fail(error); } };

server.tool("zoho_campaigns_auth_status", "Comprueba la configuración sin revelar secretos.", {}, async () => ok({
  configured: authMode(config) !== "missing",
  auth_mode: authMode(config),
  region: config.region,
  api_base_url: config.apiBaseUrl,
  has_client_id: Boolean(config.clientId),
  has_client_secret: Boolean(config.clientSecret),
  has_refresh_token: Boolean(config.refreshToken),
  has_access_token: Boolean(config.accessToken)
}));

server.tool("zoho_campaigns_bounced_contact_policy", "Explica qué permite Zoho respecto de contactos devueltos.", {}, async () => ok({
  can_list: true,
  can_query_by_list: true,
  can_query_hard_and_soft_bounces_by_campaign: true,
  can_delete_bounced_contacts: false,
  reason: "Zoho Campaigns indica expresamente que los bounced contacts no se pueden eliminar; no reciben campañas y no cuentan para el plan.",
  recommended_actions: ["consultar", "exportar", "mover otros contactos elegibles a Do-Not-Mail", "contactar soporte de Zoho si se requiere una excepción"],
  source: "https://help.zoho.com/portal/en/kb/campaigns/faqs/contact-management/articles/contact-management-faq"
}));

server.tool("zoho_campaigns_list_operations", "Lista el catálogo de operaciones incluidas, sus scopes y documentación.", {
  group: z.enum(["lists", "campaigns", "tags", "topics", "workflows", "contacts"]).optional()
}, async ({ group }) => ok(operations.filter((item) => !group || item.group === group)));

server.tool("zoho_campaigns_call", "Ejecuta cualquier operación catalogada con parámetros de Zoho. Las destructivas exigen confirmación literal.", {
  operation: z.string().min(1),
  params: z.record(z.any()).default({}),
  confirmation: z.string().optional()
}, async ({ operation, params, confirmation }) => run(async () => {
  const definition = operationMap.get(operation);
  if (!definition) throw new Error(`Operación desconocida: ${operation}. Consulte zoho_campaigns_list_operations.`);
  if (definition.destructive && confirmation !== CONFIRM) throw new Error(`Acción destructiva. Vuelva a llamar con confirmation=${CONFIRM}.`);
  const requestParams = { ...params } as Params;
  const path = definition.path.replace(/\{([a-z_]+)\}/g, (_match, key: string) => {
    const value = requestParams[key];
    if (typeof value !== "string" || !value) throw new Error(`Falta el parámetro de ruta obligatorio: ${key}.`);
    delete requestParams[key];
    return encodeURIComponent(value);
  });
  return client.request({ method: definition.method, path, params: requestParams });
}));

server.tool("zoho_campaigns_raw_request", "Cobertura avanzada para endpoints oficiales v1.1 aún no catalogados. Solo permite rutas relativas de Zoho Campaigns.", {
  method: z.enum(["GET", "POST", "DELETE", "PUT"]),
  path: z.string().startsWith("/api/v1.1/"),
  params: z.record(z.any()).default({}),
  destructive: z.boolean().default(false),
  confirmation: z.string().optional()
}, async ({ method, path, params, destructive, confirmation }) => run(async () => {
  if (destructive && confirmation !== CONFIRM) throw new Error(`Acción destructiva. Vuelva a llamar con confirmation=${CONFIRM}.`);
  if ((method === "DELETE" || /delete|erase|remove/i.test(path)) && confirmation !== CONFIRM) {
    throw new Error(`La ruta parece destructiva. Vuelva a llamar con confirmation=${CONFIRM}.`);
  }
  return client.request({ method: method as HttpMethod, path, params: params as Params });
}));

server.tool("zoho_campaigns_get_mailing_lists", "Obtiene mailing lists con paginación de Zoho.", {
  fromindex: z.number().int().positive().default(1),
  range: z.number().int().min(1).max(200).default(200),
  sort: z.enum(["asc", "desc"]).default("asc")
}, async (params) => run(() => client.request({ method: "GET", path: "/api/v1.1/getmailinglists", params })));

server.tool("zoho_campaigns_get_list_contacts", "Obtiene contactos de una lista por estado, incluido bounce.", {
  listkey: z.string().min(1),
  status: z.enum(["active", "recent", "mostrecent", "unsub", "bounce"]).default("active"),
  fromindex: z.number().int().positive().default(1),
  range: z.number().int().min(1).max(200).default(200),
  sort: z.enum(["asc", "desc"]).default("asc")
}, async (params) => run(() => client.request({ method: "GET", path: "/api/v1.1/getlistsubscribers", params })));

server.tool("zoho_campaigns_get_bounced_contacts", "Recorre listas y devuelve contactos bounced. No los elimina porque Zoho no lo permite.", {
  listkeys: z.array(z.string().min(1)).optional(),
  max_contacts: z.number().int().min(1).max(100000).optional()
}, async ({ listkeys, max_contacts }) => run(async () => {
  const limit = Math.min(max_contacts ?? config.maxAggregateContacts, config.maxAggregateContacts);
  let keys = listkeys;
  if (!keys?.length) {
    const response = await client.request<Record<string, unknown>>({ method: "GET", path: "/api/v1.1/getmailinglists", params: { fromindex: 1, range: 200, sort: "asc" } });
    const lists = (response.list_of_details ?? []) as Array<Record<string, unknown>>;
    keys = lists.map((item) => String(item.listkey ?? "")).filter(Boolean);
  }
  const contacts: Array<Record<string, unknown> & { listkey: string }> = [];
  for (const listkey of keys) {
    let fromindex = 1;
    while (contacts.length < limit) {
      const response = await client.request<Record<string, unknown>>({ method: "GET", path: "/api/v1.1/getlistsubscribers", params: { listkey, status: "bounce", fromindex, range: 200, sort: "asc" } });
      const page = ((response.list_of_details ?? response.result_of_subscribers ?? []) as Array<Record<string, unknown>>);
      contacts.push(...page.slice(0, limit - contacts.length).map((contact) => ({ ...contact, listkey })));
      if (page.length < 200) break;
      fromindex += page.length;
    }
    if (contacts.length >= limit) break;
  }
  return { count: contacts.length, truncated: contacts.length >= limit, contacts, deletion_supported: false };
}));

server.tool("zoho_campaigns_get_campaign_bounces", "Obtiene hard o soft bounces de una campaña.", {
  campaignkey: z.string().min(1),
  bounce_type: z.enum(["hard", "soft"])
}, async ({ campaignkey, bounce_type }) => run(() => client.request({
  method: "POST",
  path: "/api/v1.1/getcampaignrecipientsdata",
  params: { campaignkey, action: bounce_type === "hard" ? "senthardbounce" : "sentsoftbounce" }
})));

server.tool("zoho_campaigns_unsubscribe_contact", "Desuscribe un contacto de una lista/topic.", {
  listkey: z.string().min(1),
  email: z.string().email(),
  topic_id: z.string().optional(),
  confirmation: z.literal("CONFIRMAR_CAMBIO_DE_SUSCRIPCION")
}, async ({ listkey, email, topic_id }) => run(() => client.request({
  method: "POST", path: "/api/v1.1/json/listunsubscribe", params: { listkey, contactinfo: { "Contact Email": email }, topic_id: topic_id ?? null }
})));

server.tool("zoho_campaigns_move_to_do_not_mail", "Mueve un contacto a Do-Not-Mail; exige confirmación.", {
  email: z.string().email(),
  confirmation: z.literal("CONFIRMAR_CAMBIO_DE_SUSCRIPCION")
}, async ({ email }) => run(() => client.request({
  method: "POST", path: "/api/v1.1/json/contactdonotmail", params: { contactinfo: { "Contact Email": email } }
})));

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("No se pudo iniciar zoho-campaigns-mcp:", error);
  process.exitCode = 1;
});
