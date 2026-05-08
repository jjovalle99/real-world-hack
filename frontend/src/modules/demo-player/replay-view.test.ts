import { describe, expect, test } from "bun:test";

import type { DemoReplay } from "../api-client/types";
import {
  createReplayImageAlt,
  createReplayViewModel,
  selectReplayFrame,
} from "./replay-view";

const replay = {
  id: "blocked-exit-b3",
  name: "Blocked exit replay",
  zone: {
    id: "zone-exit-b3",
    name: "Emergency Exit B-3",
    zone_type: "emergency_exit",
    geometry: [
      { x: 0.14, y: 0.18 },
      { x: 0.58, y: 0.18 },
      { x: 0.58, y: 0.82 },
      { x: 0.14, y: 0.82 },
    ],
    policy: {
      dwell_threshold_seconds: 30,
      severity: "high",
      escalation_channel: "floor_supervisor",
    },
  },
  frames: [
    {
      id: "replay-frame-clear",
      label: "Clear exit",
      evidence_frame: {
        id: "frame-exit-clear",
        source: "replay",
        timestamp: "2026-05-08T12:00:00Z",
        image_ref: "assets/demo/exit-clear.svg",
        annotations: [{ label: "zone_clear", confidence: 0.98 }],
      },
      observation: {
        zone_id: "zone-exit-b3",
        observed_state: "clear",
        dwell_duration_seconds: 0,
        evidence_frame_id: "frame-exit-clear",
        confidence: 0.98,
      },
      assessment: {
        incident_state: "clear",
        policy_reason: "Zone is clear.",
        incident: null,
      },
    },
    {
      id: "replay-frame-blocked",
      label: "Transient blockage",
      evidence_frame: {
        id: "frame-exit-blocked",
        source: "replay",
        timestamp: "2026-05-08T12:00:08Z",
        image_ref: "assets/demo/exit-blocked.svg",
        annotations: [{ label: "zone_overlap", confidence: 0.94 }],
      },
      observation: {
        zone_id: "zone-exit-b3",
        observed_state: "blocked",
        dwell_duration_seconds: 8,
        evidence_frame_id: "frame-exit-blocked",
        confidence: 0.94,
      },
      assessment: {
        incident_state: "dwell",
        policy_reason: "Blocked for 8.0s of 30.0s dwell threshold.",
        incident: null,
      },
    },
    {
      id: "replay-frame-incident",
      label: "Sustained blockage",
      evidence_frame: {
        id: "frame-exit-sustained-blocked",
        source: "replay",
        timestamp: "2026-05-08T12:00:30Z",
        image_ref: "assets/demo/exit-blocked.svg",
        annotations: [{ label: "zone_overlap", confidence: 0.94 }],
      },
      observation: {
        zone_id: "zone-exit-b3",
        observed_state: "blocked",
        dwell_duration_seconds: 30,
        evidence_frame_id: "frame-exit-sustained-blocked",
        confidence: 0.94,
      },
      assessment: {
        incident_state: "incident_open",
        policy_reason: "Blocked for 30.0s, meeting the 30.0s dwell threshold.",
        incident: {
          id: "incident-zone-exit-b3-frame-exit-sustained-blocked",
          zone_id: "zone-exit-b3",
          state: "incident_open",
          severity: "high",
          before_evidence_frame_id: "frame-exit-sustained-blocked",
          incident_report: {
            hazard: "Blocked emergency exit",
            rationale:
              "Emergency Exit B-3 has been blocked for 30.0s, meeting the 30.0s dwell threshold.",
            recommended_action:
              "Dispatch a floor supervisor to clear the obstruction.",
            alert_text_candidate:
              "Safety notice: clear the obstruction at Emergency Exit B-3.",
          },
          alert_events: [],
          verification: null,
          audit_packet: null,
        },
      },
    },
    {
      id: "replay-frame-alert-broadcast",
      label: "Approved alert",
      evidence_frame: {
        id: "frame-exit-sustained-blocked",
        source: "replay",
        timestamp: "2026-05-08T12:00:30Z",
        image_ref: "assets/demo/exit-blocked.svg",
        annotations: [{ label: "zone_overlap", confidence: 0.94 }],
      },
      observation: {
        zone_id: "zone-exit-b3",
        observed_state: "blocked",
        dwell_duration_seconds: 30,
        evidence_frame_id: "frame-exit-sustained-blocked",
        confidence: 0.94,
      },
      assessment: {
        incident_state: "alert_broadcast",
        policy_reason: "Supervisor approved the local floor alert.",
        incident: {
          id: "incident-zone-exit-b3-frame-exit-sustained-blocked",
          zone_id: "zone-exit-b3",
          state: "alert_broadcast",
          severity: "high",
          before_evidence_frame_id: "frame-exit-sustained-blocked",
          incident_report: {
            hazard: "Blocked emergency exit",
            rationale:
              "Emergency Exit B-3 has been blocked for 30.0s, meeting the 30.0s dwell threshold.",
            recommended_action:
              "Dispatch a floor supervisor to clear the obstruction.",
            alert_text_candidate:
              "Safety notice: clear the obstruction at Emergency Exit B-3.",
          },
          alert_events: [
            {
              incident_id: "incident-zone-exit-b3-frame-exit-sustained-blocked",
              approval_actor: "demo-supervisor",
              alert_text:
                "Safety notice: clear the obstruction at Emergency Exit B-3.",
              provider: "local_audio",
              timestamp: "2026-05-08T12:00:35+00:00",
              audio_ref: "assets/audio/local-alert.wav",
            },
          ],
          verification: null,
          audit_packet: null,
        },
      },
    },
    {
      id: "replay-frame-uncertain",
      label: "Low light",
      evidence_frame: {
        id: "frame-exit-uncertain",
        source: "replay",
        timestamp: "2026-05-08T12:00:12Z",
        image_ref: "assets/demo/exit-clear.svg",
        annotations: [{ label: "low_light", confidence: 0.52 }],
      },
      observation: {
        zone_id: "zone-exit-b3",
        observed_state: "uncertain",
        dwell_duration_seconds: 0,
        evidence_frame_id: "frame-exit-uncertain",
        confidence: 0.52,
      },
      assessment: {
        incident_state: "uncertain",
        policy_reason: "Observation is uncertain.",
        incident: null,
      },
    },
  ],
} satisfies DemoReplay;

describe("createReplayViewModel", () => {
  test("maps a backend replay into clear and blocked operations view states", () => {
    const replayView = createReplayViewModel(replay);
    const clearFrame = selectReplayFrame(replayView, "replay-frame-clear");
    const blockedFrame = selectReplayFrame(replayView, "replay-frame-blocked");

    expect(clearFrame.label).toBe("Clear exit");
    expect(clearFrame.observationLabel).toBe("Clear");
    expect(clearFrame.incidentStateLabel).toBe("Clear");
    expect(clearFrame.observedState).toBe("clear");
    expect(blockedFrame.label).toBe("Transient blockage");
    expect(blockedFrame.observationLabel).toBe("Blocked");
    expect(blockedFrame.incidentStateLabel).toBe("Dwell");
    expect(blockedFrame.observedState).toBe("blocked");
    expect(replayView.zoneBox).toEqual({
      height: "64%",
      left: "14%",
      top: "18%",
      width: "44%",
    });
    expect(createReplayImageAlt(replayView, blockedFrame)).toBe(
      "Transient blockage replay frame for Emergency Exit B-3",
    );
  });

  test("preserves uncertain observations instead of treating them as clear", () => {
    const replayView = createReplayViewModel(replay);
    const uncertainFrame = selectReplayFrame(
      replayView,
      "replay-frame-uncertain",
    );

    expect(uncertainFrame.observedState).toBe("uncertain");
    expect(uncertainFrame.observationLabel).toBe("Uncertain");
  });

  test("exposes sustained-blockage incident details for the incident rail", () => {
    const replayView = createReplayViewModel(replay);
    const incidentFrame = selectReplayFrame(
      replayView,
      "replay-frame-incident",
    );

    expect(incidentFrame.incidentStateLabel).toBe("Incident open");
    expect(incidentFrame.policyReason).toContain("meeting the 30.0s");
    expect(incidentFrame.incidentSeverity).toBe("high");
    expect(incidentFrame.incidentReport).toEqual({
      hazard: "Blocked emergency exit",
      recommendedAction:
        "Dispatch a floor supervisor to clear the obstruction.",
    });
  });

  test("exposes approved local alert transcript and provider", () => {
    const replayView = createReplayViewModel(replay);
    const alertFrame = selectReplayFrame(
      replayView,
      "replay-frame-alert-broadcast",
    );

    expect(alertFrame.incidentStateLabel).toBe("Alert broadcast");
    expect(alertFrame.alert).toEqual({
      audioRef: "assets/audio/local-alert.wav",
      providerLabel: "Local audio",
      transcript: "Safety notice: clear the obstruction at Emergency Exit B-3.",
    });
  });
});
