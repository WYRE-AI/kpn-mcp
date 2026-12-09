/**
 * Tool surface.
 *
 * Default: Grexx followed by Routit IRMA, fixed order, one module-scope array.
 * `KPN_LEGACY_DEVELOPER_API=1` appends the developer.kpn.com catalog
 * (`LEGACY_TOOLS`) after the default tools. The flag is read once, when this
 * module loads, so `tools/list` is the same reference for every request.
 *
 * `tools/list` returns `TOOLS` by reference. Never sort, filter, or rebuild it.
 */
import type { Tool } from "@modelcontextprotocol/server";
import { CORE_TOOLS } from "./core.js";
import { GREXX_TOOLS } from "./grexx.js";
import { IRMA_TOOLS } from "./irma-realtime.js";
import { MOBILE_READ_TOOLS } from "./mobile-read.js";
import { MOBILE_WRITE_TOOLS } from "./mobile-write.js";
import { NETWORK_TOOLS } from "./network.js";

/** developer.kpn.com tools, design.md §4.3 order. Off unless the legacy flag is set. */
export const LEGACY_TOOLS: Tool[] = [
  ...CORE_TOOLS,
  ...NETWORK_TOOLS,
  ...MOBILE_READ_TOOLS,
  ...MOBILE_WRITE_TOOLS,
];

const DEFAULT_TOOLS: Tool[] = [...GREXX_TOOLS, ...IRMA_TOOLS];

/** Default tools followed by the legacy catalog. */
export const ALL_TOOLS: Tool[] = [...DEFAULT_TOOLS, ...LEGACY_TOOLS];

/**
 * Process-start switch. `1` appends developer.kpn.com tools. Any other value,
 * including unset, serves the default tools.
 */
export const LEGACY_DEVELOPER_API_ENABLED = process.env.KPN_LEGACY_DEVELOPER_API === "1";

export const TOOLS: Tool[] = LEGACY_DEVELOPER_API_ENABLED ? ALL_TOOLS : DEFAULT_TOOLS;

export const TOOL_NAMES = TOOLS.map((tool) => tool.name);

export { GREXX_TOOLS };
