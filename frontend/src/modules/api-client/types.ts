import type { components } from "./openapi";

/** Backend readiness response. */
export type HealthResponse = components["schemas"]["HealthResponse"];

/** Backend-generated product contract shared with the frontend. */
export type ProductContract = components["schemas"]["ProductContract"];

/** Controlled backend replay source for the operations view. */
export type DemoReplay = components["schemas"]["DemoReplay"];

/** Observed state token for a monitored critical zone. */
export type ObservedState = components["schemas"]["ObservedState"];

/** Evidence-backed observation state from the backend contract. */
export type Observation = components["schemas"]["Observation"];

/** Safety incident state from the backend contract. */
export type SafetyIncident = components["schemas"]["SafetyIncident"];
