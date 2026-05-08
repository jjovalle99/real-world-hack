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
    },
    {
      id: "replay-frame-blocked",
      label: "Blocked exit",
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
    expect(clearFrame.observedState).toBe("clear");
    expect(blockedFrame.label).toBe("Blocked exit");
    expect(blockedFrame.observationLabel).toBe("Blocked");
    expect(blockedFrame.observedState).toBe("blocked");
    expect(replayView.zoneBox).toEqual({
      height: "64%",
      left: "14%",
      top: "18%",
      width: "44%",
    });
    expect(createReplayImageAlt(replayView, blockedFrame)).toBe(
      "Blocked exit replay frame for Emergency Exit B-3",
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
});
