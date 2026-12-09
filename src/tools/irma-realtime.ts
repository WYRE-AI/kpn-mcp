/** Routit IRMA realtime reads, with request fields in vendor XSD sequence order. */
import type { Tool } from "@modelcontextprotocol/server";
import { realtimeTool, type GrexxRealtimeSpec } from "./grexx-realtime.js";

export type IrmaTier = "read" | "sensitive";
export type IrmaRealtimeSpec = GrexxRealtimeSpec & { tier: IrmaTier; maxInlineBytes?: number };

export const IRMA_REALTIME_SPECS: IrmaRealtimeSpec[] = [
  {
    tool: "irma_product_price_details",
    request: "ProductPriceDetailsRequest_V2",
    response: "ProductPriceDetailsResponse_V2",
    tier: "read",
    description: "Read product prices (IRMA ProductPriceDetailsRequest_V2).",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", nullable: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
    ],
  },
  {
    tool: "irma_related_products",
    request: "RelatedProductsRequest_V1",
    response: "RelatedProductsResponse_V1",
    tier: "read",
    description: "Find related products (IRMA RelatedProductsRequest_V1).",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
      { arg: "productCode", element: "ProductCode", type: "xsString", required: true, minLength: 1, maxLength: 13, description: "IRMA product code." },
    ],
  },
  {
    tool: "irma_upgrade_info",
    request: "GetUpgradeInfoRequest_V1",
    response: "GetUpgradeInfoResponse_V1",
    tier: "read",
    description: "Read upgrade information (IRMA GetUpgradeInfoRequest_V1).",
    fields: [
      { arg: "orderId", element: "OrderId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA order ID." },
    ],
  },
  {
    tool: "irma_planned_line",
    request: "PlannedLineRequest_V3",
    response: "PlannedLineResponse_V3",
    tier: "read",
    description: "Read planned line details (IRMA PlannedLineRequest_V3).",
    fields: [
      { arg: "zipCode", element: "ZipCode", type: "xsString", maxLength: 10, description: "Postal code." },
      { arg: "houseNr", element: "HouseNr", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "House number." },
      { arg: "houseNrExtension", element: "HouseNrExtension", type: "xsString", maxLength: 10, description: "House number extension." },
      { arg: "roomNumber", element: "RoomNumber", type: "xsString", maxLength: 20, description: "Room number." },
      { arg: "isRoomNumberKnown", element: "IsRoomNumberKnown", type: "boolean", required: true, description: "Whether the room number is known." },
    ],
  },
  {
    tool: "irma_cuf_overview",
    request: "CufOverviewRequest_V1",
    response: "CufOverviewResponse_V1",
    tier: "read",
    description: "Read the CUF overview (IRMA CufOverviewRequest_V1).",
    fields: [
      { arg: "skip", element: "Skip", type: "integer", required: true, nullable: true, min: -2147483648, max: 2147483647, description: "Records to skip. Null defaults to 0." },
      { arg: "take", element: "Take", type: "integer", required: true, nullable: true, min: -2147483648, max: 50, description: "Records to return, up to 50. Null defaults to 50." },
      { arg: "filter", element: "Filter", type: "xsString", required: true, nullable: true, description: "Filter the overview. Null returns all matching orders.", enum: [
        "UrgentCopperOff", "HasNoPermission", "FtthAvailable",
      ] },
      { arg: "sortColumn", element: "SortColumn", type: "xsString", required: true, nullable: true, description: "Column to sort by. Null defaults to OrderId.", enum: [
        "OrderId", "CustomerName", "ProductName", "CopperOffEndOfLifeDate",
        "Label", "Attribute",
      ] },
      { arg: "orderByDescending", element: "OrderByDescending", type: "boolean", required: true, nullable: true, description: "Sort in descending order. Null defaults to false." },
    ],
  },
  {
    tool: "irma_clean_internet_info",
    request: "GetCleanInternetInfoRequest_V1",
    response: "GetCleanInternetInfoResponse_V1",
    tier: "read",
    description: "Read Clean Internet details (IRMA GetCleanInternetInfoRequest_V1).",
    fields: [
      { arg: "orderId", element: "OrderId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA order ID." },
    ],
  },
  {
    tool: "irma_monthly_usage",
    request: "GetMonthlyUsageRequest_V2",
    response: "GetMonthlyUsageResponse_V2",
    tier: "sensitive",
    description: "Sensitive (usage data). Read monthly usage (IRMA GetMonthlyUsageRequest_V2). The returned ExportUrl is a short-lived download link (valid ~5 minutes per the spec) that may work without a login and expose per-number usage data. Treat the link as sensitive. Tier is advisory; the gateway must classify this tool.",
    fields: [
      { arg: "year", element: "Year", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "Usage year." },
      { arg: "month", element: "Month", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "Usage month." },
      { arg: "type", element: "Type", type: "xsString", required: true, maxLength: 10, enum: ["VoIP", "Mobile"], description: "Usage type, VoIP or Mobile." },
    ],
  },
  {
    tool: "irma_mobile_total_usage",
    request: "GetMobileSubscriptionTotalUsageRequest_V1",
    response: "GetMobileSubscriptionTotalUsageResponse_V1",
    tier: "read",
    description: "Read total mobile subscription usage (IRMA GetMobileSubscriptionTotalUsageRequest_V1).",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
    ],
  },
  {
    tool: "irma_voip_usage",
    request: "GetVoipUsageRequest_V1",
    response: "GetVoipUsageResponse_V1",
    tier: "read",
    description: "Read VoIP usage (IRMA GetVoipUsageRequest_V1).",
    fields: [
      { arg: "orderId", element: "OrderId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA order ID." },
      { arg: "phoneNumber", element: "PhoneNumber", type: "xsString", required: true, minLength: 1, maxLength: 20, pattern: /^\+\d{9,15}$/, description: "International phone number with a leading plus sign." },
    ],
  },
  {
    tool: "irma_voip_total_usage",
    request: "GetVoipTotalUsageRequest_V1",
    response: "GetVoipTotalUsageResponse_V1",
    tier: "read",
    description: "Read total VoIP usage (IRMA GetVoipTotalUsageRequest_V1).",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
    ],
  },
  {
    tool: "irma_mobile_call_forwardings",
    request: "GetMobileCallForwardingsRequest_V1",
    response: "GetMobileCallForwardingsResponse_V1",
    tier: "read",
    description: "Read mobile call forwarding settings (IRMA GetMobileCallForwardingsRequest_V1).",
    fields: [
      { arg: "orderId", element: "OrderId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA order ID." },
    ],
  },
  {
    tool: "irma_mobile_preferences",
    request: "GetMobilePreferencesRequest_V1",
    response: "GetMobilePreferencesResponse_V1",
    tier: "read",
    description: "Read mobile preferences (IRMA GetMobilePreferencesRequest_V1).",
    fields: [
      { arg: "orderId", element: "OrderId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA order ID." },
    ],
  },
  {
    tool: "irma_mobile_fixed_ip",
    request: "GetMobileFixedIPRequest_V1",
    response: "GetMobileFixedIPResponse_V1",
    tier: "read",
    description: "Read mobile fixed IP details (IRMA GetMobileFixedIPRequest_V1).",
    fields: [
      { arg: "orderId", element: "OrderId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA order ID." },
    ],
  },
  {
    tool: "irma_mobile_module",
    request: "GetMobileModuleRequest_V1",
    response: "GetMobileModuleResponse_V1",
    tier: "read",
    description: "Read mobile module details (IRMA GetMobileModuleRequest_V1).",
    fields: [
      { arg: "orderId", element: "OrderId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA order ID." },
    ],
  },
  {
    tool: "irma_hip_phone_number_orders",
    request: "GetHipPhoneNumberOrdersRequest_V1",
    response: "GetHipPhoneNumberOrdersResponse_V1",
    tier: "read",
    description: "Read phone number order details (IRMA GetHipPhoneNumberOrdersRequest_V1).",
    fields: [
      { arg: "orderIds", element: "OrderIds", type: "integerList", required: true, item: "OrderId", min: 1, max: 50, itemMin: -2147483648, description: "IRMA phone number order IDs." },
    ],
  },
  {
    tool: "irma_cloud_tenant",
    request: "CloudTenantRequest_V2",
    response: "CloudTenantResponse_V2",
    tier: "sensitive",
    description: "Sensitive (PII). Read cloud tenant details (IRMA CloudTenantRequest_V2), including FirstName, LastName, and EmailAddress. Tier is advisory; the gateway must classify this tool.",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
    ],
  },
  {
    tool: "irma_ms_tenant_exists",
    request: "MicrosoftTenantExistsCheckRequest_V1",
    response: "MicrosoftTenantExistsCheckResponse_V1",
    tier: "read",
    description: "Check whether a tenant exists (IRMA MicrosoftTenantExistsCheckRequest_V1).",
    fields: [
      { arg: "tenantName", element: "TenantName", type: "xsString", required: true, pattern: /^[a-zA-Z0-9.\-_]{1,27}\.onmicrosoft\.com$/, description: "Tenant name." },
    ],
  },
  {
    tool: "irma_ms_tenant_availability",
    request: "MicrosoftTenantAvailabilityCheckRequest_V1",
    response: "MicrosoftTenantAvailabilityCheckResponse_V1",
    tier: "read",
    description: "Check tenant name availability (IRMA MicrosoftTenantAvailabilityCheckRequest_V1).",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
      { arg: "tenantName", element: "TenantName", type: "xsString", required: true, pattern: /^[a-zA-Z0-9.\-_]{1,50}$/, description: "Tenant name." },
    ],
  },
  {
    tool: "irma_ms_tenant_domain_ownership",
    request: "MicrosoftTenantDomainOwnershipCheckRequest_V1",
    response: "MicrosoftTenantDomainOwnershipCheckResponse_V1",
    tier: "read",
    description: "Check tenant domain ownership (IRMA MicrosoftTenantDomainOwnershipCheckRequest_V1).",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
      { arg: "tenantId", element: "TenantId", type: "xsString", required: true, pattern: /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, description: "Tenant ID in UUID format." },
    ],
  },
  {
    tool: "irma_ms_subscription_end_date",
    request: "MicrosoftProductOrderLineSubscriptionEndDateRequest_V1",
    response: "MicrosoftProductOrderLineSubscriptionEndDateResponse_V1",
    tier: "read",
    description: "Read the subscription end date (IRMA MicrosoftProductOrderLineSubscriptionEndDateRequest_V1).",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
      { arg: "productId", element: "ProductId", type: "xsString", required: true, maxLength: 50, description: "IRMA product code." },
      { arg: "orderId", element: "OrderId", type: "integer", min: -2147483648, max: 2147483647, description: "IRMA order ID." },
    ],
  },
  {
    tool: "irma_vps_templates",
    request: "GetVpsTemplatesRequest_V1",
    response: "GetVpsTemplatesResponse_V1",
    tier: "read",
    description: "List VPS templates (IRMA GetVpsTemplatesRequest_V1).",
    fields: [],
  },
  {
    tool: "irma_alarm247_select_options",
    request: "Alarm247SelectOptionsRequest_V1",
    response: "Alarm247SelectOptionsResponse_V1",
    tier: "read",
    description: "List Alarm247 options (IRMA Alarm247SelectOptionsRequest_V1).",
    fields: [
      { arg: "productCode", element: "ProductCode", type: "xsString", required: true, minLength: 1, maxLength: 13, description: "IRMA product code." },
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
    ],
  },
  {
    tool: "irma_camera_verification_select_options",
    request: "CameraVerificationSelectOptionsRequest_V1",
    response: "CameraVerificationSelectOptionsResponse_V1",
    tier: "read",
    description: "List camera verification options (IRMA CameraVerificationSelectOptionsRequest_V1).",
    fields: [
      { arg: "productCode", element: "ProductCode", type: "xsString", required: true, minLength: 1, description: "IRMA product code." },
    ],
  },
  {
    tool: "irma_router_access_list_select_options",
    request: "RouterAccessListSelectOptionsRequest_V1",
    response: "RouterAccessListSelectOptionsResponse_V1",
    tier: "read",
    description: "List router access options (IRMA RouterAccessListSelectOptionsRequest_V1).",
    fields: [],
  },
  {
    tool: "irma_get_contact",
    request: "GetContactRequest_V1",
    response: "ContactResponse_V1",
    tier: "sensitive",
    description: "Sensitive (PII). Read a contact (IRMA GetContactRequest_V1). Tier is advisory; the gateway must classify this tool.",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
      { arg: "contactId", element: "ContactId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA contact ID." },
    ],
  },
  {
    tool: "irma_search_contacts",
    request: "GetContactsByCustomerIdAndSearchParametersRequest_V1",
    response: "ContactResponsePagingResult_V1",
    tier: "sensitive",
    description: "Sensitive (PII). Search customer contacts (IRMA GetContactsByCustomerIdAndSearchParametersRequest_V1). Tier is advisory; the gateway must classify this tool.",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
      { arg: "searchParameters", element: "SearchParameters", type: "object", required: true, description: "Search criteria. Pass an empty object for an unfiltered search.", fields: [
        { arg: "keyword", element: "KeyWord", type: "xsString", nullable: true, maxLength: 100, description: "Search text for display name, email, or phone number." },
        { arg: "enabledSystemNotification", element: "EnabledSystemNotification", type: "xsString", nullable: true, description: "Filter by enabled system notification.", enum: [
          "Primary", "Management", "Financial", "Technical",
          "Commercial", "HelpDesk247", "Security", "OrderStatusUpdates",
          "AntiDdos", "ProActiveFiberNotifications", "HighUsageNotifications",
        ] },
        { arg: "enabledThresholdAlert", element: "EnabledThresholdAlert", type: "xsString", nullable: true, description: "Filter by enabled threshold alert.", enum: [
          "CustomerVoipBlockingLimit", "PartnerVoipWarningLimit", "CustomerVoipWarningLimit", "CustomerMobileHighUsage",
          "PartnerMobileHighUsage", "PartnerEsimUnblock", "PartnerM2MHighUsage",
        ] },
      ] },
      { arg: "offset", element: "Offset", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "Number of contacts to skip." },
      { arg: "limit", element: "Limit", type: "integer", nullable: true, min: -2147483648, max: 2147483647, description: "Maximum number of contacts to return." },
    ],
  },
  {
    tool: "irma_list_invoices",
    request: "CustomerInvoiceCatalogRequest_V1",
    response: "CustomerInvoiceCatalogResponse_V1",
    tier: "sensitive",
    description: "Sensitive (financial). List customer invoices (IRMA CustomerInvoiceCatalogRequest_V1). Tier is advisory; the gateway must classify this tool.",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
    ],
  },
  {
    tool: "irma_get_invoice_document",
    request: "CustomerInvoiceDocumentRequest_V1",
    response: "CustomerInvoiceDocumentResponse_V1",
    tier: "sensitive",
    maxInlineBytes: 5 * 1024 * 1024,
    description: "Sensitive (financial). Read an invoice document (IRMA CustomerInvoiceDocumentRequest_V1). Tier is advisory; the gateway must classify this tool.",
    fields: [
      { arg: "customerId", element: "CustomerId", type: "integer", required: true, min: -2147483648, max: 2147483647, description: "IRMA customer ID." },
      { arg: "invoiceDocumentId", element: "InvoiceDocumentId", type: "xsString", required: true, minLength: 1, maxLength: 100, description: "Invoice document ID." },
    ],
  },
];

export const IRMA_TOOL_TIERS: Record<string, IrmaTier> = Object.fromEntries(
  IRMA_REALTIME_SPECS.map(({ tool, tier }) => [tool, tier])
);

export const IRMA_TOOLS: Tool[] = IRMA_REALTIME_SPECS.map((spec) => ({
  ...realtimeTool(spec),
  _meta: { "ai.wyre/tier": spec.tier },
}));
