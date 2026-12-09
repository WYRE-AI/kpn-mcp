import type { GrexxClient } from "@wyre-ai/node-kpn";
import { IRMA_REALTIME_SPECS } from "../tools/irma-realtime.js";
import { callRealtime } from "./grexx-realtime.js";
import type { GrexxToolHandler } from "./grexx.js";

const IRMA_SECRET_KEY = /^(?:(?:pin|puk|puc)\d?|pincode|pukcode|passcode|passphrase|activationcode|confirmationcode|voicemailpin|voicemailcode)$|(?:password|secret|token|api_?key)$/i;

const BYTES_PER_MIB = 1024 * 1024;

function checkInlineDocument(document: unknown, maxInlineBytes: number): string | undefined {
  if (typeof document !== "string") return;
  // XML base64 can include line breaks and other whitespace.
  const base64 = document.replace(/\s/g, "");
  const padding = base64.endsWith("==") ? 2 : Number(base64.endsWith("="));
  const bytes = Math.floor(base64.length * 3 / 4) - padding;
  if (bytes > maxInlineBytes) {
    return `Invoice document is too large to return inline (${bytes} bytes > ${maxInlineBytes / BYTES_PER_MIB} MiB limit).`;
  }
}

export const IRMA_HANDLERS: Record<string, GrexxToolHandler> = Object.fromEntries(
  IRMA_REALTIME_SPECS.map((spec) => [
    spec.tool,
    (client: GrexxClient, args: Record<string, unknown>) => callRealtime(client, spec, args, IRMA_SECRET_KEY, {
      wholeValue: true,
      checkResponse: ({ Document }) => spec.maxInlineBytes === undefined
        ? undefined
        : checkInlineDocument(Document, spec.maxInlineBytes),
    }),
  ])
);
