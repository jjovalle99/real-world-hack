import { describe, expect, test } from "bun:test";

import type { ProductContract } from "../api-client/types";
import { createContractSummary } from "./operations-summary";

const contract = {
  primary_workflow: "emergency_exit_obstruction",
  observation_states: ["clear", "blocked", "uncertain", "camera_unavailable"],
  incident_states: ["clear", "dwell", "alert_pending", "closed"],
  severity_levels: ["high"],
  zone_types: ["emergency_exit"],
  provider_boundaries: [
    "perception",
    "incident_reporting",
    "voice",
    "verification",
    "review_export",
  ],
  reference_zone: {
    id: "zone-exit-b3",
    name: "Emergency Exit B-3",
    zone_type: "emergency_exit",
    geometry: [
      { x: 0.14, y: 0.18 },
      { x: 0.58, y: 0.18 },
      { x: 0.58, y: 0.82 },
    ],
    policy: {
      dwell_threshold_seconds: 30,
      severity: "high",
      escalation_channel: "floor_supervisor",
    },
  },
  reference_evidence_frame: {
    id: "frame-reference-blocked",
    source: "replay",
    timestamp: "2026-05-08T12:00:00Z",
    image_ref: "assets/demo/reference-blocked.jpg",
    annotations: [{ label: "zone_overlap", confidence: 0.94 }],
  },
  reference_observation: {
    zone_id: "zone-exit-b3",
    observed_state: "blocked",
    dwell_duration_seconds: 30,
    evidence_frame_id: "frame-reference-blocked",
    confidence: 0.94,
  },
  reference_incident: {
    id: "incident-reference",
    zone_id: "zone-exit-b3",
    state: "alert_pending",
    severity: "high",
    before_evidence_frame_id: "frame-reference-blocked",
  },
} satisfies ProductContract;

describe("createContractSummary", () => {
  test("formats generated backend contract values for the operations shell", () => {
    const summary = createContractSummary(contract);

    expect(summary.primaryWorkflowLabel).toBe("Emergency exit obstruction");
    expect(summary.referenceZoneName).toBe("Emergency Exit B-3");
    expect(summary.referenceIncidentState).toBe("Alert pending");
    expect(summary.referenceEvidenceTimestamp).toBe("2026-05-08T12:00:00Z");
    expect(summary.observationStateLabels).toContain("Camera unavailable");
    expect(summary.providerBoundaryLabels).toEqual([
      "Perception",
      "Incident reporting",
      "Voice",
      "Verification",
      "Review export",
    ]);
  });
});
