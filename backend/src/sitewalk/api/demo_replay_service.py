from sitewalk.contracts import DemoReplay, ObservationReplay, ReplayFrame
from sitewalk.safety import assess_observation


def assess_demo_replay(replay: ObservationReplay) -> DemoReplay:
    """Apply safety lifecycle policy to a perception replay."""
    return DemoReplay(
        id=replay.id,
        name=replay.name,
        zone=replay.zone,
        frames=[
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
        ],
    )
