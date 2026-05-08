from datetime import UTC, datetime

from sitewalk.contracts import (
    DemoReplay,
    IncidentState,
    ObservationAssessment,
    ObservationReplay,
    ReplayFrame,
    SafetyIncident,
)
from sitewalk.safety import assess_observation
from sitewalk.voice import broadcast_local_audio_alert


def assess_demo_replay(replay: ObservationReplay) -> DemoReplay:
    """Apply safety lifecycle policy to a perception replay."""
    assessed_frames = build_assessed_replay_frames(replay)

    return DemoReplay(
        id=replay.id,
        name=replay.name,
        zone=replay.zone,
        frames=[*assessed_frames, build_approved_alert_frame(assessed_frames)],
    )


def build_assessed_replay_frames(replay: ObservationReplay) -> list[ReplayFrame]:
    return [
        ReplayFrame(
            id=frame.id,
            label=frame.label,
            evidence_frame=frame.evidence_frame,
            observation=frame.observation,
            assessment=assess_observation(
                zone=replay.zone,
                evidence_frame=frame.evidence_frame,
                observation=frame.observation,
            ),
        )
        for frame in replay.frames
    ]


def build_approved_alert_frame(assessed_frames: list[ReplayFrame]) -> ReplayFrame:
    source_frame = assessed_frames[-1]
    source_assessment = source_frame.assessment

    if source_assessment.incident is None:
        raise ValueError("demo alert frame requires an open incident")

    approved_incident = approve_incident_alert(
        incident=source_assessment.incident,
        approval_actor="demo-supervisor",
        timestamp=datetime(2026, 5, 8, 12, 0, 35, tzinfo=UTC),
    )

    return ReplayFrame(
        id="replay-frame-alert-broadcast",
        label="Approved alert",
        evidence_frame=source_frame.evidence_frame,
        observation=source_frame.observation,
        assessment=ObservationAssessment(
            incident_state=IncidentState.ALERT_BROADCAST,
            policy_reason="Supervisor approved the local floor alert.",
            incident=approved_incident,
        ),
    )


def approve_incident_alert(
    *,
    incident: SafetyIncident,
    approval_actor: str,
    timestamp: datetime,
) -> SafetyIncident:
    if incident.state != IncidentState.INCIDENT_OPEN:
        raise ValueError("only incident_open incidents can be approved for alert")

    alert_event = broadcast_local_audio_alert(
        incident=incident,
        approval_actor=approval_actor,
        timestamp=timestamp,
    )

    return SafetyIncident(
        id=incident.id,
        zone_id=incident.zone_id,
        state=IncidentState.ALERT_BROADCAST,
        severity=incident.severity,
        before_evidence_frame_id=incident.before_evidence_frame_id,
        incident_report=incident.incident_report,
        alert_events=[*incident.alert_events, alert_event],
        verification=incident.verification,
        audit_packet=incident.audit_packet,
    )
