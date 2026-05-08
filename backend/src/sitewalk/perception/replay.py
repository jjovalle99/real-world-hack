from datetime import UTC, datetime

from sitewalk.contracts import (
    DemoReplay,
    EvidenceAnnotation,
    EvidenceFrame,
    EvidenceSource,
    Observation,
    ObservedState,
    ReplayFrame,
)
from sitewalk.demo_data import PRIMARY_DEMO_ZONE


def build_blocked_exit_replay() -> DemoReplay:
    """Build the controlled clear-to-blocked emergency-exit replay."""
    clear_evidence = EvidenceFrame(
        id="frame-exit-clear",
        source=EvidenceSource.REPLAY,
        timestamp=datetime(2026, 5, 8, 12, 0, 0, tzinfo=UTC),
        image_ref="assets/demo/exit-clear.svg",
        annotations=[
            EvidenceAnnotation(label="zone_clear", confidence=0.98),
        ],
    )
    blocked_evidence = EvidenceFrame(
        id="frame-exit-blocked",
        source=EvidenceSource.REPLAY,
        timestamp=datetime(2026, 5, 8, 12, 0, 8, tzinfo=UTC),
        image_ref="assets/demo/exit-blocked.svg",
        annotations=[
            EvidenceAnnotation(label="zone_overlap", confidence=0.94),
        ],
    )

    return DemoReplay(
        id="blocked-exit-b3",
        name="Blocked exit replay",
        zone=PRIMARY_DEMO_ZONE,
        frames=[
            ReplayFrame(
                id="replay-frame-clear",
                label="Clear exit",
                evidence_frame=clear_evidence,
                observation=Observation(
                    zone_id=PRIMARY_DEMO_ZONE.id,
                    observed_state=ObservedState.CLEAR,
                    dwell_duration_seconds=0,
                    evidence_frame_id=clear_evidence.id,
                    confidence=0.98,
                ),
            ),
            ReplayFrame(
                id="replay-frame-blocked",
                label="Blocked exit",
                evidence_frame=blocked_evidence,
                observation=Observation(
                    zone_id=PRIMARY_DEMO_ZONE.id,
                    observed_state=ObservedState.BLOCKED,
                    dwell_duration_seconds=8,
                    evidence_frame_id=blocked_evidence.id,
                    confidence=0.94,
                ),
            ),
        ],
    )


BLOCKED_EXIT_REPLAY = build_blocked_exit_replay()
