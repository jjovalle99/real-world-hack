import type { ProductContract } from "../api-client/types";

/** UI-ready summary derived from generated backend product contracts. */
export type ContractSummary = {
  incidentStateLabels: string[];
  observationStateLabels: string[];
  referenceEvidenceTimestamp: string;
  primaryWorkflowLabel: string;
  providerBoundaryLabels: string[];
  referenceIncidentState: string;
  referenceObservationState: string;
  referenceZoneName: string;
};

/** Convert generated backend contract tokens into operations-shell labels. */
export function createContractSummary(
  contract: ProductContract,
): ContractSummary {
  return {
    incidentStateLabels: contract.incident_states.map(formatToken),
    observationStateLabels: contract.observation_states.map(formatToken),
    primaryWorkflowLabel: formatToken(contract.primary_workflow),
    providerBoundaryLabels: contract.provider_boundaries.map(formatToken),
    referenceEvidenceTimestamp: contract.reference_evidence_frame.timestamp,
    referenceIncidentState: formatToken(contract.reference_incident.state),
    referenceObservationState: formatToken(
      contract.reference_observation.observed_state,
    ),
    referenceZoneName: contract.reference_zone.name,
  };
}

function formatToken(value: string): string {
  const phrase = value
    .split("_")
    .map((word) => `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`)
    .join(" ");

  return `${phrase.slice(0, 1)}${phrase.slice(1).toLowerCase()}`;
}
