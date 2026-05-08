from datetime import UTC, datetime

from fastapi import APIRouter

from sitewalk.contracts import (
    CriticalZone,
    CriticalZonePolicy,
    EvidenceAnnotation,
    EvidenceFrame,
    EvidenceSource,
    IncidentState,
    Observation,
    ObservedState,
    ProductContract,
    ProviderBoundary,
    SafetyIncident,
    Severity,
    ZonePoint,
    ZoneType,
)

router = APIRouter(prefix="/api", tags=["contracts"])

REFERENCE_ZONE = CriticalZone(
    id="zone-exit-b3",
    name="Emergency Exit B-3",
    zone_type=ZoneType.EMERGENCY_EXIT,
    geometry=[
        ZonePoint(x=0.14, y=0.18),
        ZonePoint(x=0.58, y=0.18),
        ZonePoint(x=0.58, y=0.82),
        ZonePoint(x=0.14, y=0.82),
    ],
    policy=CriticalZonePolicy(
        dwell_threshold_seconds=30,
        severity=Severity.HIGH,
        escalation_channel="floor_supervisor",
    ),
)

REFERENCE_EVIDENCE_FRAME = EvidenceFrame(
    id="frame-reference-blocked",
    source=EvidenceSource.REPLAY,
    timestamp=datetime(2026, 5, 8, 12, 0, 0, tzinfo=UTC),
    image_ref="assets/demo/reference-blocked.jpg",
    annotations=[
        EvidenceAnnotation(label="zone_overlap", confidence=0.94),
    ],
)

REFERENCE_OBSERVATION = Observation(
    zone_id=REFERENCE_ZONE.id,
    observed_state=ObservedState.BLOCKED,
    dwell_duration_seconds=30,
    evidence_frame_id=REFERENCE_EVIDENCE_FRAME.id,
    confidence=0.94,
)

REFERENCE_INCIDENT = SafetyIncident(
    id="incident-reference",
    zone_id=REFERENCE_ZONE.id,
    state=IncidentState.ALERT_PENDING,
    severity=Severity.HIGH,
    before_evidence_frame_id=REFERENCE_EVIDENCE_FRAME.id,
)

REFERENCE_PRODUCT_CONTRACT = ProductContract(
    primary_workflow="emergency_exit_obstruction",
    observation_states=list(ObservedState),
    incident_states=list(IncidentState),
    severity_levels=list(Severity),
    zone_types=list(ZoneType),
    provider_boundaries=list(ProviderBoundary),
    reference_zone=REFERENCE_ZONE,
    reference_evidence_frame=REFERENCE_EVIDENCE_FRAME,
    reference_observation=REFERENCE_OBSERVATION,
    reference_incident=REFERENCE_INCIDENT,
)


@router.get("/product-contract")
async def get_product_contract() -> ProductContract:
    """Return the shared product contract catalog."""
    return REFERENCE_PRODUCT_CONTRACT
