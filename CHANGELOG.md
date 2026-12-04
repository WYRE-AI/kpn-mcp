# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Releases are cut by semantic-release from Conventional Commits.

## [Unreleased]

### Fixed

- Custom-price decimal strings that would lose digits are rejected before confirmation.
- Ambiguous successful-status Grexx write responses now advise checking the order before retrying.

- Admin-only Grexx tools (`kpn_grexx_delete_contact`) are enforced, not just hidden: unless
  `KPN_GREXX_ADMIN_TOOLS_ENABLED=1` they are neither listed nor callable (`Unknown tool`).
- Contact and VoIP writes validate before confirming, and the prompt shows the validated IDs and
  changed fields instead of the tool description. The delete header (`PartnerReference`,
  `DateCreated`) is generated server-side.
- `kpn_grexx_search_contacts`: `offset` is a skip count starting at 0 (XSD), `limit` is at least 1,
  and the notification filters take a single value. VoIP phone numbers use international format;
  device user name and line port accept only letters, digits, - and _.
- Grexx realtime validation errors are caller-facing sentences per field (for example
  "Postcode must look like 1234AB: four digits, then two letters." or "Order number (orderId)
  is required.") and no longer show the regular expression.
- Grexx tool descriptions start with a verb, say "Read-only." on every read, end with the Grexx
  message name, and use "KPN customer number (IRMA customer ID)", "VoIP" and "Microsoft 365" consistently.
- Length errors read "<Field> can't be empty." or "<Field> must be at least N characters."
  instead of "character(s)".
- `kpn_grexx_custom_price` asks "Accept KPN's custom price on order N?" (or Reject) and lists only the
  validated order, decision, prices and remark, with "Reversible: not through this tool."
- Decimal errors read "<Field> must be a number, e.g. 24.95."; Microsoft 365 tenant name and tenant ID
  errors explain the expected form.
- Boolean errors read "<Field> must be true or false." and point out a quoted "true"/"false" string.
- Line-troubleshooting tools and the `kpn_grexx_planned_line` address fields use plain wording.
- **The HTTP transport no longer exits on a malformed request (WYREAI-741).** The request
  target was parsed against the client-supplied `Host` header, and a value that does not parse
  (or a target such as `//`) threw inside the request listener before authentication. The
  target is now parsed against a fixed base, so `Host` is no longer consulted, and a target
  that still cannot be parsed gets a `400` JSON response while the server keeps running.
- HTTP mode fails closed when `CONDUIT_S2S_SECRET` is empty or a known placeholder
  (CWE-306). `MCP_ALLOW_INSECURE_DEV=1` is the only bypass and listens on
  `127.0.0.1`. Gateway mode still rejects requests that omit Grexx credential headers.
- MCP Registry publishing: the `server.json` description is now under the registry's
  100-character limit. Releases since 2.0.0 failed the "Validate server.json" step
  with 422, so the registry listing stopped updating. A test now enforces the limit.

### Added

- Four Grexx IRMA realtime reads for usage and cost reporting:
  `kpn_grexx_mobile_total_usage`, `kpn_grexx_voip_usage`,
  `kpn_grexx_voip_total_usage`, and `kpn_grexx_invoice_catalog`.
- Three Grexx IRMA realtime reads for subscription and upgrade context:
  `kpn_grexx_microsoft_subscription_end_date`, `kpn_grexx_upgrade_info`, and
  `kpn_grexx_related_products`.
- Five Grexx IRMA realtime reads for the VOIP/cloud pricing batch:
  `kpn_grexx_hip_number_orders`, `kpn_grexx_clean_internet_info`,
  `kpn_grexx_cloud_tenant`, `kpn_grexx_microsoft_tenant_exists`, and
  `kpn_grexx_microsoft_domain_ownership`.
- `kpn_grexx_custom_price` is a confirmed destructive write that submits an
  accepted or rejected custom price decision. General retries are disabled; the SDK can
  refresh the token and resend once after HTTP 401, so one confirmed write may produce
  more than one HTTP request.
- 11 Grexx IRMA realtime tools built from the portal request XSDs: `kpn_grexx_carrier_info`,
  `kpn_grexx_radius_check`, `kpn_grexx_ras_check`, `kpn_grexx_start_line_diagnose`,
  `kpn_grexx_customer_data`, `kpn_grexx_order_summary`, `kpn_grexx_get_sim`,
  `kpn_grexx_mobile_settings`, `kpn_grexx_mobile_usage`, `kpn_grexx_mobile_orders` and
  `kpn_grexx_available_portings`. Requests are sent in XSD element order (IRMA rejects any
  other order with 109). The ten reads passed IRMA XSD validation on acceptatie;
  `start_line_diagnose` starts a real test, so it was not sent.
- Grexx `NinaResponse` rejections (HTTP 200, `IsSuccess=false`) and a filled root
  `ErrorMessage` are tool errors, and `NinaResponse` 102/108 get the usual IP and
  rate-limit hints. SIM PUK (`Puc1`), eSIM activation/confirmation codes and the
  RadiusCheck PPP password are masked, and Grexx error text never includes a raw
  response body.
- `kpn_grexx_prequalification`: address and product-type availability per supplier
  through Grexx `PrequalificationRequest_V2`. When `hasBroadband` is true,
  `serviceId` or `referencePhoneNumber` is required.
- `kpn_grexx_order_data`: customer id, product code, and quantity for an IRMA
  order id through `OrderDataRequest_V1`.
- `kpn_grexx_test_connection`: verify OAuth and realtime access with a zipcode probe
  of public reference address 1012JS 1.
- `kpn_grexx_zipcode_check`: look up address technology and speeds through Grexx IRMA.
- Four Grexx IRMA realtime reads for line troubleshooting: `kpn_grexx_mobile_call_forwardings`,
  `kpn_grexx_mobile_preferences`, `kpn_grexx_mobile_module`, and `kpn_grexx_planned_line`.
  Requests are sent in XSD element order and all four are read-only.
- Initial KPN MCP server: flat 23-tool surface over `@wyre-ai/node-kpn` covering
  Disturbance Check, Internet Speed Check, SIM Swap and Mobile Services Management (MSM v11).
- Dual-era serving on the v2 SDK (`^2.0.0-beta.5`): one shared `McpServerFactory` via
  `createMcpHandler({ legacy: 'stateless' })` + `toNodeHandler` for HTTP and `serveStdio`
  for stdio; identical deterministic tool list for every caller and both protocol eras
  (proved by `scripts/smoke-dual-era.mjs`).
- Gateway mode (`AUTH_MODE=gateway`): per-request credential binding from
  `X-KPN-Client-Id` / `X-KPN-Client-Secret` and the optional `X-KPN-MSM-Client-Id` /
  `X-KPN-MSM-Client-Secret` pair, with a 401 JSON-RPC (-32001) gate before the MCP handler
  that also rejects a half MSM pair. No env fallback. `KPN_BASE_URL` is env-mode only.
- Fail-closed confirmation (MRTR `inputRequired` seam, `confirm_destructive_action` for
  non-interactive callers) on the SIM block/unblock/replace, order authorize/cancel and
  PUK-reveal tools; destructive-warning convention enforced by
  `scripts/lint-destructive-warnings.mjs` in CI.
- Contact and VoIP pilot tools: `kpn_grexx_get_contact`,
  `kpn_grexx_search_contacts`, `kpn_grexx_create_contact`, `kpn_grexx_update_contact`,
  `kpn_grexx_modify_voip_user`, and `kpn_grexx_modify_device_profile`. Writes and the
  admin contact delete use fail-closed confirmation; the admin delete is hidden by default.
- PIN/PUK masking on every tool that returns contract or order details.
- GHCR container (node:22-alpine multi-stage, non-root, linux/amd64), MCP Registry
  `server.json`, fleet CI via the centralized reusable release workflow. No deploy job:
  KPN is a conduit-only vendor.

### Changed

- Depend on `@wyre-ai/node-kpn` `^2.1.0` (tag `v2.1.0`, node-kpn#5). kpn-mcp
  hands token minting to `GrexxClient`, which sends HTTP Basic first and may fall
  back to form-body `client_id` / `client_secret` after HTTP 400/401
  `invalid_client`. `POST /realtime` still uses the Bearer token.
- The default tool catalog now contains the four Grexx tools. Set
  `KPN_LEGACY_DEVELOPER_API=1` to append the existing 23 developer.kpn.com tools.
- Grexx uses OAuth 2.0 client credentials and Bearer authentication, with token minting,
  caching, and the 401 remint handled by `@wyre-ai/node-kpn`. Gateway mode requires
  `X-KPN-Grexx-Username` and `X-KPN-Grexx-Password`, with no environment credential
  fallback. Grexx base and token URLs are environment-only; caller-supplied URL
  headers are rejected with HTTP 400.
- Legacy tools use the `@wyre-ai/node-kpn/legacy` export.

### Notes

- Built from KPN's published OpenAPI specs and documentation, and tested against mocks only.
  It has not yet been run against live KPN credentials.
