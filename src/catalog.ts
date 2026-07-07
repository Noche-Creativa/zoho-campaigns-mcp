export type HttpMethod = "GET" | "POST" | "DELETE" | "PUT";

export interface Operation {
  name: string;
  group: "lists" | "campaigns" | "tags" | "topics" | "workflows" | "contacts";
  method: HttpMethod;
  path: string;
  scope: string;
  destructive?: boolean;
  description: string;
  docs: string;
}

const docs = (slug: string) => `https://www.zoho.com/campaigns/help/developers/${slug}.html`;

export const operations: Operation[] = [
  { name: "get_mailing_lists", group: "lists", method: "GET", path: "/api/v1.1/getmailinglists", scope: "ZohoCampaigns.contact.READ", description: "Lista las mailing lists.", docs: docs("get-mailing-lists") },
  { name: "get_list_advanced_details", group: "lists", method: "GET", path: "/api/v1.1/getlistadvanceddetails", scope: "ZohoCampaigns.contact.READ", description: "Obtiene detalles avanzados de una lista.", docs: docs("get-list-advanced-details") },
  { name: "get_list_contacts", group: "lists", method: "GET", path: "/api/v1.1/getlistsubscribers", scope: "ZohoCampaigns.contact.READ", description: "Obtiene contactos por estado: active, recent, mostrecent, unsub o bounce.", docs: docs("get-list-subscribers") },
  { name: "get_contact_fields", group: "contacts", method: "GET", path: "/api/v1.1/contact/allfields", scope: "ZohoCampaigns.contact.READ", description: "Obtiene todos los campos de contacto.", docs: docs("get-contact-fields") },
  { name: "get_segment_details", group: "lists", method: "GET", path: "/api/v1.1/getsegmentdetails", scope: "ZohoCampaigns.contact.READ", description: "Obtiene segmentos.", docs: docs("get-segment-details") },
  { name: "get_segment_contacts", group: "lists", method: "GET", path: "/api/v1.1/getsegmentcontacts", scope: "ZohoCampaigns.contact.READ", description: "Obtiene contactos de un segmento.", docs: docs("get-segment-contacts") },
  { name: "update_list", group: "lists", method: "POST", path: "/api/v1.1/updatelistdetails", scope: "ZohoCampaigns.contact.UPDATE", description: "Actualiza una mailing list.", docs: docs("update-list-details") },
  { name: "delete_mailing_list", group: "lists", method: "POST", path: "/api/v1.1/deletemailinglist", scope: "ZohoCampaigns.contact.DELETE", destructive: true, description: "Elimina una mailing list; no equivale a borrar contactos devueltos.", docs: docs("delete-mailing-list") },
  { name: "total_contacts", group: "lists", method: "GET", path: "/api/v1.1/totalcontacts", scope: "ZohoCampaigns.contact.READ", description: "Cuenta los contactos de una lista.", docs: docs("total-contacts") },
  { name: "subscribe_contact", group: "contacts", method: "POST", path: "/api/v1.1/json/listsubscribe", scope: "ZohoCampaigns.contact.CREATE", description: "Suscribe o agrega un contacto y permite asociar topics.", docs: docs("contact-subscribe") },
  { name: "unsubscribe_contact", group: "contacts", method: "POST", path: "/api/v1.1/json/listunsubscribe", scope: "ZohoCampaigns.contact.UPDATE", description: "Desuscribe un contacto de una lista/topic.", docs: docs("contact-unsubscribe") },
  { name: "move_to_do_not_mail", group: "contacts", method: "POST", path: "/api/v1.1/json/contactdonotmail", scope: "ZohoCampaigns.contact.UPDATE", description: "Mueve un contacto al registro Do-Not-Mail.", docs: docs("do-not-mail") },
  { name: "add_list_and_contacts", group: "lists", method: "POST", path: "/api/v1.1/json/addlistandcontacts", scope: "ZohoCampaigns.contact.CREATE", description: "Crea una lista y agrega contactos.", docs: docs("add-list-and-contacts") },
  { name: "add_contacts_bulk", group: "lists", method: "POST", path: "/api/v1.1/json/addlistcontactsinbulk", scope: "ZohoCampaigns.contact.CREATE", description: "Agrega contactos en lote a una lista existente.", docs: docs("add-contacts-in-bulk") },
  { name: "create_custom_field", group: "contacts", method: "POST", path: "/api/v1.1/createcustomfield", scope: "ZohoCampaigns.contact.CREATE", description: "Crea un campo personalizado.", docs: docs("create-custom-field") },
  { name: "create_merge_tag", group: "contacts", method: "POST", path: "/api/v1.1/createmergetags", scope: "ZohoCampaigns.campaign.CREATE", description: "Crea merge tags.", docs: docs("create-merge-tags") },

  { name: "get_campaign_details", group: "campaigns", method: "GET", path: "/api/v1.1/getcampaigndetails", scope: "ZohoCampaigns.campaign.READ", description: "Obtiene detalles y métricas de una campaña.", docs: docs("campaign-details") },
  { name: "create_campaign", group: "campaigns", method: "POST", path: "/api/v1.1/createCampaign", scope: "ZohoCampaigns.campaign.CREATE", description: "Crea una campaña.", docs: docs("create-campaign") },
  { name: "send_campaign", group: "campaigns", method: "POST", path: "/api/v1.1/sendcampaign", scope: "ZohoCampaigns.campaign.UPDATE", description: "Envía una campaña revisada.", docs: docs("send-campaign") },
  { name: "schedule_campaign", group: "campaigns", method: "POST", path: "/api/v1.1/sendcampaign", scope: "ZohoCampaigns.campaign.UPDATE", description: "Programa una campaña; requiere isschedule=true.", docs: docs("schedule-campaign") },
  { name: "clone_campaign", group: "campaigns", method: "POST", path: "/api/v1.1/clonecampaign", scope: "ZohoCampaigns.campaign.CREATE", description: "Clona una campaña.", docs: docs("clone-campaign") },
  { name: "campaign_reports", group: "campaigns", method: "GET", path: "/api/v1.1/campaignreports", scope: "ZohoCampaigns.campaign.READ", description: "Obtiene el reporte de una campaña.", docs: docs("campaign-reports") },
  { name: "recent_campaigns", group: "campaigns", method: "GET", path: "/api/v1.1/recentcampaigns", scope: "ZohoCampaigns.campaign.READ", description: "Lista campañas recientes.", docs: docs("recent-campaigns") },
  { name: "recent_sent_campaigns", group: "campaigns", method: "GET", path: "/api/v1.1/recentsentcampaigns", scope: "ZohoCampaigns.campaign.READ", description: "Lista campañas enviadas recientemente.", docs: docs("recent-sent-campaigns") },
  { name: "last_campaign_report", group: "campaigns", method: "GET", path: "/api/v1.1/getlastcampaignreport", scope: "ZohoCampaigns.campaign.READ", description: "Obtiene el último reporte de campaña.", docs: docs("last-campaign-report") },
  { name: "campaign_recipients", group: "campaigns", method: "POST", path: "/api/v1.1/getcampaignrecipientsdata", scope: "ZohoCampaigns.campaign.READ", description: "Obtiene destinatarios, incluidos senthardbounce y sentsoftbounce.", docs: docs("campaign-recipient-data") },
  { name: "view_coupon", group: "campaigns", method: "GET", path: "/api/v1.1/viewcoupondetails", scope: "ZohoCampaigns.campaign.READ", description: "Consulta detalles de un cupón.", docs: docs("view-coupon-details") },
  { name: "change_coupon_status", group: "campaigns", method: "POST", path: "/api/v1.1/changecouponstatus", scope: "ZohoCampaigns.campaign.UPDATE", description: "Cambia el estado de un cupón.", docs: docs("change-coupon-status") },
  { name: "delete_campaign", group: "campaigns", method: "POST", path: "/api/v1.1/deletecampaign", scope: "ZohoCampaigns.campaign.DELETE", destructive: true, description: "Elimina una campaña irreversiblemente.", docs: docs("delete-campaign") },

  { name: "create_tag", group: "tags", method: "GET", path: "/api/v1.1/tag/add", scope: "ZohoCampaigns.contact.UPDATE", description: "Crea un tag.", docs: docs("tag-management/create-tag") },
  { name: "associate_tag", group: "tags", method: "GET", path: "/api/v1.1/tag/associate", scope: "ZohoCampaigns.contact.UPDATE", description: "Asocia un tag a contactos.", docs: docs("tag-management/associate-tag") },
  { name: "dissociate_tag", group: "tags", method: "GET", path: "/api/v1.1/tag/deassociate", scope: "ZohoCampaigns.contact.UPDATE", description: "Desasocia un tag de contactos.", docs: docs("tag-management/deassociate-tag") },
  { name: "delete_tag", group: "tags", method: "GET", path: "/api/v1.1/tag/delete", scope: "ZohoCampaigns.contact.UPDATE", destructive: true, description: "Elimina un tag.", docs: docs("tag-management/delete-tag") },
  { name: "get_tags", group: "tags", method: "GET", path: "/api/v1.1/tag/getalltags", scope: "ZohoCampaigns.contact.UPDATE", description: "Lista tags.", docs: docs("tag-management/get-all-tags") },

  { name: "create_topic", group: "topics", method: "POST", path: "/api/v1.1/topics", scope: "ZohoCampaigns.contact.CREATE", description: "Crea topics.", docs: docs("create-topics") },
  { name: "get_topics", group: "topics", method: "GET", path: "/api/v1.1/topics", scope: "ZohoCampaigns.contact.READ", description: "Lista topics.", docs: docs("get-topics") },
  { name: "get_products", group: "topics", method: "GET", path: "/api/v1.1/topics/products", scope: "ZohoCampaigns.contact.READ", description: "Lista productos de topic management.", docs: docs("get-product") },

  { name: "get_open_workflows", group: "workflows", method: "GET", path: "/api/v1.1/workflow", scope: "ZohoCampaigns.workflow.READ", description: "Lista workflows personalizados abiertos.", docs: docs("get-open-custom-workflows") },
  { name: "trigger_workflow_contacts", group: "workflows", method: "POST", path: "/api/v1.1/workflow/{workflow_key}/action/trigger", scope: "ZohoCampaigns.workflow.CREATE", description: "Agrega hasta 200 contactos a un workflow personalizado; requiere workflow_key.", docs: docs("trigger-contacts") }
];

export const operationMap = new Map(operations.map((operation) => [operation.name, operation]));
