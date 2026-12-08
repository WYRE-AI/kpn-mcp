import type { GrexxClient } from "@wyre-ai/node-kpn";
import { IRMA_REALTIME_SPECS } from "../tools/irma-realtime.js";
import { callRealtime } from "./grexx-realtime.js";
import type { GrexxToolHandler } from "./grexx.js";

const IRMA_SECRET_KEY = /^(?:(?:pin|puk|puc)\d?|activationcode|confirmationcode|voicemailpin|voicemailcode)$|(?:password|secret)$/i;

export const IRMA_HANDLERS: Record<string, GrexxToolHandler> = Object.fromEntries(
  IRMA_REALTIME_SPECS.map((spec) => [
    spec.tool,
    (client: GrexxClient, args: Record<string, unknown>) => callRealtime(client, spec, args, IRMA_SECRET_KEY),
  ])
);
