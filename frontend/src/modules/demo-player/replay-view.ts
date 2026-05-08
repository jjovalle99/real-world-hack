import type { DemoReplay, ObservedState } from "../api-client/types";
import { formatToken } from "../safety-ui/format-token";

/** Incident report fields prepared for the operations rail. */
export type IncidentReportView = {
  hazard: string;
  recommendedAction: string;
};

/** Alert event fields prepared for the operations rail. */
export type AlertEventView = {
  audioRef: string | null;
  providerLabel: string;
  transcript: string;
};

/** Clearance verification fields prepared for the operations rail. */
export type ClearanceVerificationView = {
  afterEvidenceFrameId: string;
  confidenceLabel: string;
  rationale: string;
  verdictLabel: string;
};

/** Audit packet fields prepared for the operations rail. */
export type AuditPacketView = {
  afterFrameId: string;
  afterTimestamp: string;
  alertTranscript: string;
  beforeFrameId: string;
  beforeTimestamp: string;
};

/** Local review sample fields prepared for the operations rail. */
export type ReviewSampleView = {
  exportStatusLabel: string;
  humanDecisionLabel: string;
  labels: string[];
};

/** Replay frame data prepared for the operations view. */
export type ReplayFrameView = {
  alert: AlertEventView | null;
  auditPacket: AuditPacketView | null;
  confidenceLabel: string;
  dwellLabel: string;
  id: string;
  imageRef: string;
  incidentReport: IncidentReportView | null;
  incidentSeverity: string;
  incidentStateLabel: string;
  label: string;
  observedState: ObservedState;
  observationLabel: string;
  policyReason: string;
  reviewSample: ReviewSampleView | null;
  timestamp: string;
  verification: ClearanceVerificationView | null;
};

/** CSS-ready bounding box for a normalized critical-zone polygon. */
export type ZoneBox = {
  height: string;
  left: string;
  top: string;
  width: string;
};

/** UI-ready replay state for the active operations view frame. */
export type ReplayViewModel = {
  framesById: ReadonlyMap<string, ReplayFrameView>;
  frameOptions: ReplayFrameView[];
  replayName: string;
  zoneBox: ZoneBox;
  zoneName: string;
};

/** Convert a backend demo replay into operations view data. */
export function createReplayViewModel(replay: DemoReplay): ReplayViewModel {
  const frameOptions = replay.frames.map((frame) => ({
    alert: createAlertView(frame.assessment.incident),
    auditPacket: createAuditPacketView(frame.assessment.incident),
    confidenceLabel: formatConfidence(frame.observation.confidence),
    dwellLabel: `${frame.observation.dwell_duration_seconds}s dwell`,
    id: frame.id,
    imageRef: frame.evidence_frame.image_ref,
    incidentReport: createIncidentReportView(frame.assessment.incident),
    incidentSeverity: frame.assessment.incident?.severity ?? "none",
    incidentStateLabel: formatToken(frame.assessment.incident_state),
    label: frame.label,
    observedState: frame.observation.observed_state,
    observationLabel: formatToken(frame.observation.observed_state),
    policyReason: frame.assessment.policy_reason,
    reviewSample: createReviewSampleView(frame.assessment.incident),
    timestamp: frame.evidence_frame.timestamp,
    verification: createVerificationView(frame.assessment.incident),
  }));
  const firstFrame = frameOptions[0];

  if (firstFrame === undefined) {
    throw new Error("Demo replay has no frames");
  }

  return {
    framesById: new Map(frameOptions.map((frame) => [frame.id, frame])),
    frameOptions,
    replayName: replay.name,
    zoneBox: createZoneBox(replay),
    zoneName: replay.zone.name,
  };
}

/** Select the requested replay frame, falling back to the first replay frame. */
export function selectReplayFrame(
  replayView: ReplayViewModel,
  activeFrameId: string,
): ReplayFrameView {
  const firstFrame = replayView.frameOptions[0];

  if (firstFrame === undefined) {
    throw new Error("Demo replay has no frames");
  }

  return replayView.framesById.get(activeFrameId) ?? firstFrame;
}

/** Build accessible image text for a selected replay frame. */
export function createReplayImageAlt(
  replayView: ReplayViewModel,
  activeFrame: ReplayFrameView,
): string {
  return `${activeFrame.label} replay frame for ${replayView.zoneName}`;
}

function createZoneBox(replay: DemoReplay): ZoneBox {
  const firstPoint = replay.zone.geometry[0];

  if (firstPoint === undefined) {
    throw new Error("Demo replay zone has no geometry");
  }

  let left = firstPoint.x;
  let right = firstPoint.x;
  let top = firstPoint.y;
  let bottom = firstPoint.y;

  for (const point of replay.zone.geometry.slice(1)) {
    left = Math.min(left, point.x);
    right = Math.max(right, point.x);
    top = Math.min(top, point.y);
    bottom = Math.max(bottom, point.y);
  }

  return {
    height: formatPercent(bottom - top),
    left: formatPercent(left),
    top: formatPercent(top),
    width: formatPercent(right - left),
  };
}

function formatPercent(value: number): string {
  return `${Number((value * 100).toFixed(2))}%`;
}

function formatConfidence(confidence: number | null | undefined): string {
  if (typeof confidence !== "number") {
    return "Confidence unavailable";
  }

  return `${Math.round(confidence * 100)}% confidence`;
}

function createIncidentReportView(
  incident: DemoReplay["frames"][number]["assessment"]["incident"],
): IncidentReportView | null {
  const report = incident?.incident_report;

  if (report === undefined || report === null) {
    return null;
  }

  return {
    hazard: report.hazard,
    recommendedAction: report.recommended_action,
  };
}

function createAlertView(
  incident: DemoReplay["frames"][number]["assessment"]["incident"],
): AlertEventView | null {
  const alertEvent = incident?.alert_events?.[0];

  if (alertEvent === undefined) {
    return null;
  }

  return {
    audioRef: alertEvent.audio_ref ?? null,
    providerLabel: formatToken(alertEvent.provider),
    transcript: alertEvent.alert_text,
  };
}

function createVerificationView(
  incident: DemoReplay["frames"][number]["assessment"]["incident"],
): ClearanceVerificationView | null {
  const verification = incident?.verification;

  if (verification === undefined || verification === null) {
    return null;
  }

  return {
    afterEvidenceFrameId: verification.after_evidence_frame_id,
    confidenceLabel: formatConfidence(verification.confidence),
    rationale: verification.rationale,
    verdictLabel: formatToken(verification.verdict),
  };
}

function createAuditPacketView(
  incident: DemoReplay["frames"][number]["assessment"]["incident"],
): AuditPacketView | null {
  const auditPacket = incident?.audit_packet;

  if (auditPacket === undefined || auditPacket === null) {
    return null;
  }

  return {
    afterFrameId: auditPacket.after_frame_id,
    afterTimestamp: auditPacket.after_timestamp,
    alertTranscript: auditPacket.alert_transcript,
    beforeFrameId: auditPacket.before_frame_id,
    beforeTimestamp: auditPacket.before_timestamp,
  };
}

function createReviewSampleView(
  incident: DemoReplay["frames"][number]["assessment"]["incident"],
): ReviewSampleView | null {
  const reviewSample = incident?.review_sample;

  if (reviewSample === undefined || reviewSample === null) {
    return null;
  }

  return {
    exportStatusLabel: formatToken(reviewSample.export_status),
    humanDecisionLabel: formatToken(reviewSample.human_decision),
    labels: reviewSample.labels.map(formatToken),
  };
}
