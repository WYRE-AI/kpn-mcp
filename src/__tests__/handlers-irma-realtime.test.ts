import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseXml, readGrexxStatus, renderRealtimeBody, type GrexxClient } from "@wyre-ai/node-kpn";
import { handleToolCall } from "../handlers/index.js";
import { maskSecrets } from "../handlers/grexx-realtime.js";
import { MASK } from "../handlers/masking.js";
import type { ToolResult } from "../handlers/results.js";
import { GREXX_TOOLS } from "../tools/grexx.js";
import { IRMA_REALTIME_SPECS, IRMA_TOOL_TIERS, IRMA_TOOLS } from "../tools/irma-realtime.js";

// Response fixtures were generated from the vendor XSDs and validated with lxml.
const SRC = fileURLToPath(new URL("../", import.meta.url));

function stub(xml: string) {
  const postRealtime = vi.fn<GrexxClient["postRealtime"]>(async () => {
    const document = parseXml(xml);
    return {
      ...readGrexxStatus(document),
      httpStatus: 200,
      requestId: "req-1",
      rootElement: Object.keys(document)[0],
      rawXml: xml,
      document,
    };
  });
  return { client: { postRealtime } as unknown as GrexxClient, postRealtime };
}

function resultText(result: unknown): string {
  return ((result as ToolResult).content[0] as { text: string }).text;
}

// Roots and element names are transcribed from the XSDs independently of the specs.
const CASES: Array<{
  tool: string;
  request: string;
  response: string;
  args: Record<string, unknown>;
  body: Record<string, unknown>;
}> = [
  {
    tool: "irma_product_price_details", request: "ProductPriceDetailsRequest_V2", response: "ProductPriceDetailsResponse_V2",
    args: {}, body: {},
  },
  {
    tool: "irma_related_products", request: "RelatedProductsRequest_V1", response: "RelatedProductsResponse_V1",
    args: { productCode: "DEMO-101", customerId: 234567 }, body: { CustomerId: 234567, ProductCode: "DEMO-101" },
  },
  {
    tool: "irma_upgrade_info", request: "GetUpgradeInfoRequest_V1", response: "GetUpgradeInfoResponse_V1",
    args: { orderId: 123456 }, body: { OrderId: 123456 },
  },
  {
    tool: "irma_planned_line", request: "PlannedLineRequest_V3", response: "PlannedLineResponse_V3",
    args: { isRoomNumberKnown: false, houseNr: 1 }, body: { HouseNr: 1, IsRoomNumberKnown: false },
  },
  {
    tool: "irma_cuf_overview", request: "CufOverviewRequest_V1", response: "CufOverviewResponse_V1",
    args: { orderByDescending: false, sortColumn: "OrderId", filter: "FtthAvailable", take: 10, skip: 0 },
    body: { Skip: 0, Take: 10, Filter: "FtthAvailable", SortColumn: "OrderId", OrderByDescending: false },
  },
  {
    tool: "irma_clean_internet_info", request: "GetCleanInternetInfoRequest_V1", response: "GetCleanInternetInfoResponse_V1",
    args: { orderId: 123456 }, body: { OrderId: 123456 },
  },
  {
    tool: "irma_monthly_usage", request: "GetMonthlyUsageRequest_V2", response: "GetMonthlyUsageResponse_V2",
    args: { type: "Mobile", month: 11, year: 2026 }, body: { Year: 2026, Month: 11, Type: "Mobile" },
  },
  {
    tool: "irma_mobile_total_usage", request: "GetMobileSubscriptionTotalUsageRequest_V1",
    response: "GetMobileSubscriptionTotalUsageResponse_V1",
    args: { customerId: 234567 }, body: { CustomerId: 234567 },
  },
  {
    tool: "irma_voip_usage", request: "GetVoipUsageRequest_V1", response: "GetVoipUsageResponse_V1",
    args: { phoneNumber: "+12025550101", orderId: 123456 }, body: { OrderId: 123456, PhoneNumber: "+12025550101" },
  },
  {
    tool: "irma_voip_total_usage", request: "GetVoipTotalUsageRequest_V1", response: "GetVoipTotalUsageResponse_V1",
    args: { customerId: 234567 }, body: { CustomerId: 234567 },
  },
  {
    tool: "irma_mobile_call_forwardings", request: "GetMobileCallForwardingsRequest_V1",
    response: "GetMobileCallForwardingsResponse_V1", args: { orderId: 123456 }, body: { OrderId: 123456 },
  },
  {
    tool: "irma_mobile_preferences", request: "GetMobilePreferencesRequest_V1", response: "GetMobilePreferencesResponse_V1",
    args: { orderId: 123456 }, body: { OrderId: 123456 },
  },
  {
    tool: "irma_mobile_fixed_ip", request: "GetMobileFixedIPRequest_V1", response: "GetMobileFixedIPResponse_V1",
    args: { orderId: 123456 }, body: { OrderId: 123456 },
  },
  {
    tool: "irma_mobile_module", request: "GetMobileModuleRequest_V1", response: "GetMobileModuleResponse_V1",
    args: { orderId: 123456 }, body: { OrderId: 123456 },
  },
  {
    tool: "irma_hip_phone_number_orders", request: "GetHipPhoneNumberOrdersRequest_V1",
    response: "GetHipPhoneNumberOrdersResponse_V1", args: { orderIds: [123456] }, body: { OrderIds: { OrderId: [123456] } },
  },
  {
    tool: "irma_cloud_tenant", request: "CloudTenantRequest_V2", response: "CloudTenantResponse_V2",
    args: { customerId: 234567 }, body: { CustomerId: 234567 },
  },
  {
    tool: "irma_ms_tenant_exists", request: "MicrosoftTenantExistsCheckRequest_V1", response: "MicrosoftTenantExistsCheckResponse_V1",
    args: { tenantName: "example.onmicrosoft.com" }, body: { TenantName: "example.onmicrosoft.com" },
  },
  {
    tool: "irma_ms_tenant_availability", request: "MicrosoftTenantAvailabilityCheckRequest_V1",
    response: "MicrosoftTenantAvailabilityCheckResponse_V1",
    args: { tenantName: "example", customerId: 234567 }, body: { CustomerId: 234567, TenantName: "example" },
  },
  {
    tool: "irma_ms_tenant_domain_ownership", request: "MicrosoftTenantDomainOwnershipCheckRequest_V1",
    response: "MicrosoftTenantDomainOwnershipCheckResponse_V1",
    args: { tenantId: "01234567-89ab-cdef-0123-456789abcdef", customerId: 234567 },
    body: { CustomerId: 234567, TenantId: "01234567-89ab-cdef-0123-456789abcdef" },
  },
  {
    tool: "irma_ms_subscription_end_date", request: "MicrosoftProductOrderLineSubscriptionEndDateRequest_V1",
    response: "MicrosoftProductOrderLineSubscriptionEndDateResponse_V1",
    args: { productId: "DEMO-101", customerId: 234567 }, body: { CustomerId: 234567, ProductId: "DEMO-101" },
  },
  {
    tool: "irma_vps_templates", request: "GetVpsTemplatesRequest_V1", response: "GetVpsTemplatesResponse_V1",
    args: {}, body: {},
  },
  {
    tool: "irma_alarm247_select_options", request: "Alarm247SelectOptionsRequest_V1", response: "Alarm247SelectOptionsResponse_V1",
    args: { customerId: 234567, productCode: "DEMO-101" }, body: { ProductCode: "DEMO-101", CustomerId: 234567 },
  },
  {
    tool: "irma_camera_verification_select_options", request: "CameraVerificationSelectOptionsRequest_V1",
    response: "CameraVerificationSelectOptionsResponse_V1", args: { productCode: "DEMO-101" }, body: { ProductCode: "DEMO-101" },
  },
  {
    tool: "irma_router_access_list_select_options", request: "RouterAccessListSelectOptionsRequest_V1",
    response: "RouterAccessListSelectOptionsResponse_V1", args: {}, body: {},
  },
  {
    tool: "irma_get_contact", request: "GetContactRequest_V1", response: "ContactResponse_V1",
    args: { contactId: 345678, customerId: 234567 }, body: { CustomerId: 234567, ContactId: 345678 },
  },
  {
    tool: "irma_search_contacts", request: "GetContactsByCustomerIdAndSearchParametersRequest_V1",
    response: "ContactResponsePagingResult_V1", args: { offset: 0, searchParameters: {}, customerId: 234567 },
    body: { CustomerId: 234567, SearchParameters: {}, Offset: 0 },
  },
  {
    tool: "irma_list_invoices", request: "CustomerInvoiceCatalogRequest_V1", response: "CustomerInvoiceCatalogResponse_V1",
    args: { customerId: 234567 }, body: { CustomerId: 234567 },
  },
  {
    tool: "irma_get_invoice_document", request: "CustomerInvoiceDocumentRequest_V1", response: "CustomerInvoiceDocumentResponse_V1",
    args: { invoiceDocumentId: "doc-0042", customerId: 234567 }, body: { CustomerId: 234567, InvoiceDocumentId: "doc-0042" },
  },
];

afterEach(() => vi.unstubAllGlobals());

describe("IRMA realtime reads", () => {
  it.each(CASES)("$tool posts the ordered XSD body and parses its response", async ({ tool, request, response, args, body }) => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const xml = readFileSync(join(SRC, "__tests__", "fixtures", "irma", `${response}.xml`), "utf8");
    const { client, postRealtime } = stub(xml);
    const result = await handleToolCall({ grexx: client }, tool, args);

    expect(postRealtime).toHaveBeenCalledExactlyOnceWith(request, body, { idempotent: true });
    expect(JSON.stringify(postRealtime.mock.calls[0][1])).toBe(JSON.stringify(body));
    expect(fetch).not.toHaveBeenCalled();
    expect(result).not.toHaveProperty("isError", true);
    const data = JSON.parse(resultText(result));
    const payload = parseXml(xml)[response] as Record<string, unknown>;
    const expectedData = Object.fromEntries(Object.entries(payload).filter(([key]) => key !== "Status"));
    expect(data).toMatchObject({ request, response, httpStatus: 200, requestId: "req-1" });
    expect(data.data).toEqual(expectedData);
  });

  it("requires Grexx credentials", async () => {
    const result = await handleToolCall({}, "irma_vps_templates", {});
    expect(result).toHaveProperty("isError", true);
    expect(resultText(result)).toMatch(/Missing Grexx credentials/);
  });

  it.each([
    ["irma_related_products", { customerId: 1 }, /productCode.*required/],
    ["irma_related_products", { customerId: 1, productCode: "" }, /productCode.*at least 1/],
    ["irma_related_products", { customerId: 1, productCode: "x".repeat(14) }, /productCode.*at most 13/],
    ["irma_mobile_fixed_ip", { orderId: 2147483648 }, /orderId.*at most 2147483647/],
    ["irma_hip_phone_number_orders", { orderIds: [] }, /orderIds.*at least 1/],
    ["irma_hip_phone_number_orders", { orderIds: Array.from({ length: 51 }, () => 1) }, /orderIds.*at most 50/],
    ["irma_voip_usage", { orderId: 1, phoneNumber: "12025550101" }, /phoneNumber.*does not match/],
    ["irma_ms_tenant_availability", { customerId: 1, tenantName: "x".repeat(51) }, /tenantName.*does not match/],
    ["irma_cuf_overview", { skip: 0, take: 51, filter: null, sortColumn: null, orderByDescending: null }, /take.*at most 50/],
    ["irma_cuf_overview", { skip: 0, take: 10, filter: "Any", sortColumn: null, orderByDescending: null }, /filter.*FtthAvailable/],
    ["irma_search_contacts", { customerId: 1, offset: 0 }, /searchParameters.*required/],
    ["irma_search_contacts", { customerId: 1, offset: 0, searchParameters: [] }, /searchParameters.*object/],
    ["irma_search_contacts", { customerId: 1, offset: 0, searchParameters: { enabledSystemNotification: "All" } }, /enabledSystemNotification.*Primary/],
    ["irma_planned_line", { houseNr: 1, isRoomNumberKnown: false, zipCode: "x".repeat(11) }, /zipCode.*at most 10/],
    ["irma_planned_line", { houseNr: 1, isRoomNumberKnown: false, houseNrExtension: "x".repeat(11) }, /houseNrExtension.*at most 10/],
    ["irma_planned_line", { houseNr: 1, isRoomNumberKnown: false, roomNumber: "x".repeat(21) }, /roomNumber.*at most 20/],
    ["irma_search_contacts", { customerId: 1, offset: 0, searchParameters: { keyword: "x".repeat(101) } }, /keyword.*at most 100/],
    ["irma_ms_subscription_end_date", { customerId: 1, productId: "x".repeat(51) }, /productId.*at most 50/],
    ["irma_get_invoice_document", { customerId: 1, invoiceDocumentId: "x".repeat(101) }, /invoiceDocumentId.*at most 100/],
    ["irma_monthly_usage", { year: 2026, month: 11, type: "x".repeat(11) }, /type.*at most 10/],
    ["irma_monthly_usage", { year: 2026, month: 11, type: "Other" }, /type.*VoIP, Mobile/],
  ] as const)("%s rejects invalid arguments (%j)", async (tool, args, message) => {
    const { client, postRealtime } = stub("<Unused/>");
    const result = await handleToolCall({ grexx: client }, tool, args);
    expect(result).toHaveProperty("isError", true);
    expect(resultText(result)).toMatch(message);
    expect(postRealtime).not.toHaveBeenCalled();
  });

  it("emits explicit nils for required nillable elements", async () => {
    const { client, postRealtime } = stub("<CufOverviewResponse_V1/>");
    const result = await handleToolCall({ grexx: client }, "irma_cuf_overview", {
      skip: null, take: null, filter: null, sortColumn: null, orderByDescending: null,
    });
    expect(result).not.toHaveProperty("isError", true);
    expect(postRealtime).toHaveBeenCalledExactlyOnceWith(
      "CufOverviewRequest_V1",
      '<CufOverviewRequest_V1 xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
        '<Skip xsi:nil="true"/><Take xsi:nil="true"/><Filter xsi:nil="true"/>' +
        '<SortColumn xsi:nil="true"/><OrderByDescending xsi:nil="true"/></CufOverviewRequest_V1>',
      { idempotent: true }
    );
  });

  it("preserves string content and nested sequence order", async () => {
    const { client, postRealtime } = stub("<ContactResponsePagingResult_V1/>");
    await handleToolCall({ grexx: client }, "irma_search_contacts", {
      limit: 5,
      offset: 0,
      searchParameters: { enabledThresholdAlert: "CustomerMobileHighUsage", enabledSystemNotification: "Primary", keyword: "  a&b  " },
      customerId: 1,
    });
    const [root, body] = postRealtime.mock.calls[0];
    expect(renderRealtimeBody(root, body)).toContain(
      "<CustomerId>1</CustomerId><SearchParameters><KeyWord>  a&amp;b  </KeyWord>" +
      "<EnabledSystemNotification>Primary</EnabledSystemNotification>" +
      "<EnabledThresholdAlert>CustomerMobileHighUsage</EnabledThresholdAlert></SearchParameters><Offset>0</Offset><Limit>5</Limit>"
    );
  });

  it.each(["109", "107"])("reports NinaResponse %s as a Grexx error", async (code) => {
    const { client } = stub(
      `<NinaResponse><IsSuccess>false</IsSuccess><ErrorCode>${code}</ErrorCode><ErrorMessage>Rejected</ErrorMessage></NinaResponse>`
    );
    const result = await handleToolCall({ grexx: client }, "irma_vps_templates", {});
    expect(result).toHaveProperty("isError", true);
    expect(resultText(result)).toContain(`Grexx error (HTTP 200, ${code}): Rejected`);
  });

  it("masks secret fields at every depth and preserves adjacent settings", async () => {
    const secrets = [
      "Password", "SipPassword", "VoicemailPassword", "BroadSoftPassword", "BgpPassword", "InitialPassword",
      "VoicemailPin", "VoicemailCode", "Puk", "Puk2", "Puc1", "Pin", "Pin2", "ActivationCode", "ConfirmationCode",
      "SipSecret", "SharedSecret", "Pincode", "PinCode", "PukCode", "Passcode", "Passphrase",
      "Token", "AccessToken", "ApiKey", "ServiceApiKey", "Api_Key", "ServiceApi_Key",
    ];
    const xml = secrets.map((key) => `<${key}>secret-value</${key}>`).join("");
    const { client } = stub(
      "<GetMobilePreferencesResponse_V1>" + xml +
      "<Outer><Entry>" + xml +
      "<Username>demo</Username><SipUsername>sip-demo</SipUsername><SipUri>sip:demo@example.invalid</SipUri>" +
      "<SipDomain>example.invalid</SipDomain><BlockVoicemail>false</BlockVoicemail>" +
      "<PinnedAt>2026-11-01</PinnedAt><Tokens>2</Tokens></Entry><Entry><Pin>another-secret</Pin></Entry>" +
      "</Outer></GetMobilePreferencesResponse_V1>"
    );
    const result = await handleToolCall({ grexx: client }, "irma_mobile_preferences", { orderId: 1 });
    const masked = Object.fromEntries(secrets.map((key) => [key, MASK]));
    expect(JSON.parse(resultText(result))).toMatchObject({
      secretsMasked: true,
      data: {
        ...masked,
        Outer: { Entry: [{
          ...masked, Username: "demo", SipUsername: "sip-demo", SipUri: "sip:demo@example.invalid",
          SipDomain: "example.invalid", BlockVoicemail: "false", PinnedAt: "2026-11-01", Tokens: "2",
        }, { Pin: MASK }] },
      },
    });
  });

  it("masks entire IRMA secret arrays and objects and preserves empty strings", async () => {
    const { client } = stub(
      "<GetMobilePreferencesResponse_V1>" +
      "<Pin>1</Pin><Pin>2</Pin><Password><Value>x</Value></Password><Token/>" +
      "</GetMobilePreferencesResponse_V1>"
    );
    const result = await handleToolCall({ grexx: client }, "irma_mobile_preferences", { orderId: 1 });
    expect(JSON.parse(resultText(result))).toMatchObject({
      secretsMasked: true,
      data: { Pin: MASK, Password: MASK, Token: "" },
    });
  });

  it("keeps default Grexx masking limited to non-empty string leaves", () => {
    expect(maskSecrets({ Pin: ["1"], Outer: { Pin: "2", Password: "" } })).toEqual({
      Pin: ["1"], Outer: { Pin: MASK, Password: "" },
    });
  });

  it.each([
    { bytes: 5 * 1024 * 1024 - 1, tooLarge: false },
    { bytes: 5 * 1024 * 1024, tooLarge: false },
    { bytes: 5 * 1024 * 1024 + 1, tooLarge: true },
  ])("checks invoice document size at $bytes decoded bytes", async ({ bytes, tooLarge }) => {
    const base64 = Buffer.alloc(bytes, 0x78).toString("base64");
    const { client } = stub(
      "<CustomerInvoiceDocumentResponse_V1>" +
      `<Document>${base64.slice(0, 64)}\n${base64.slice(64)}</Document>` +
      "</CustomerInvoiceDocumentResponse_V1>"
    );
    const result = await handleToolCall({ grexx: client }, "irma_get_invoice_document", {
      customerId: 1, invoiceDocumentId: "doc-1",
    });
    if (tooLarge) {
      expect(result).toHaveProperty("isError", true);
      expect(resultText(result)).toBe(`Invoice document is too large to return inline (${bytes} bytes > 5 MiB limit).`);
    } else {
      expect(result).not.toHaveProperty("isError", true);
      expect(JSON.parse(resultText(result)).data.Document.replace(/\s/g, "")).toBe(base64);
    }
  });
});

it("registers exactly the IRMA spec tools with their read-only annotations and tiers", () => {
  const sensitive = [
    "irma_monthly_usage", "irma_cloud_tenant", "irma_get_contact", "irma_search_contacts",
    "irma_list_invoices", "irma_get_invoice_document",
  ];
  const names = CASES.map(({ tool }) => tool);
  expect(IRMA_TOOLS.map(({ name }) => name)).toEqual(names);
  expect(IRMA_REALTIME_SPECS.map(({ tool }) => tool)).toEqual(names);
  expect(Object.keys(IRMA_TOOL_TIERS)).toEqual(names);
  expect(Object.keys(IRMA_TOOL_TIERS).filter((name) => IRMA_TOOL_TIERS[name] === "sensitive")).toEqual(sensitive);
  const grexxNames = GREXX_TOOLS.map(({ name }) => name);
  for (const tool of IRMA_TOOLS) {
    expect(tool.name).toMatch(/^irma_[a-z0-9_]+$/);
    expect(grexxNames).not.toContain(tool.name);
    expect(tool._meta?.["ai.wyre/tier"]).toBe(IRMA_TOOL_TIERS[tool.name]);
    expect(IRMA_TOOL_TIERS[tool.name]).toBe(sensitive.includes(tool.name) ? "sensitive" : "read");
    expect(tool.annotations).toMatchObject({ readOnlyHint: true, idempotentHint: true, openWorldHint: true });
    if (sensitive.includes(tool.name)) {
      const category = tool.name === "irma_monthly_usage" ? "usage data"
        : tool.name.includes("invoice") ? "financial" : "PII";
      expect(tool.description?.startsWith(`Sensitive (${category}).`)).toBe(true);
      expect(tool.description).toContain("Tier is advisory; the gateway must classify this tool.");
    }
  }
});

it("keeps the Routit interface path out of production sources", () => {
  for (const entry of readdirSync(SRC, { recursive: true, withFileTypes: true })) {
    const path = join(entry.parentPath, entry.name);
    if (entry.isFile() && relative(SRC, path).split(sep)[0] !== "__tests__") {
      expect(readFileSync(path, "utf8"), path).not.toContain("/interfaces/routit");
    }
  }
});
