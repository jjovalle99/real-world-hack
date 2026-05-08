import type { AlertProvider } from "../api-client/types";

const providerLabels = {
  elevenlabs: "ElevenLabs",
  local_audio: "Local audio",
  mistral: "Mistral",
} satisfies Record<AlertProvider, string>;

/** Format backend alert provider tokens for product UI. */
export function formatAlertProvider(provider: AlertProvider): string {
  return providerLabels[provider];
}
