from datetime import UTC, datetime

import pytest

from sitewalk.contracts import (
    AlertEvent,
    AlertProvider,
)
from sitewalk.voice.mistral_voxtral import (
    MistralVoxtralAlertRequest,
    MistralVoxtralAlertResult,
    build_mistral_voxtral_broadcaster,
)

pytestmark = pytest.mark.anyio


@pytest.fixture
def anyio_backend() -> str:
    return "asyncio"


def make_approved_alert_event() -> AlertEvent:
    return AlertEvent(
        incident_id="incident-exit-b3-20260508T120030Z",
        approval_actor="demo-supervisor",
        alert_text="Safety notice: clear the obstruction at Emergency Exit B-3.",
        provider=AlertProvider.LOCAL_AUDIO,
        timestamp=datetime(2026, 5, 8, 12, 0, 35, tzinfo=UTC).isoformat(),
        audio_ref="assets/audio/local-alert.wav",
    )


async def test_mistral_voxtral_broadcaster_returns_alert_event_contract() -> None:
    requests: list[MistralVoxtralAlertRequest] = []

    async def synthesize_alert(
        request: MistralVoxtralAlertRequest,
    ) -> MistralVoxtralAlertResult:
        requests.append(request)
        return MistralVoxtralAlertResult(
            audio_ref="assets/audio/mistral-voxtral-alert.wav",
            transcript=request.alert_text,
        )

    approved_alert = make_approved_alert_event()
    broadcaster = build_mistral_voxtral_broadcaster(
        client=synthesize_alert,
        model="voxtral-mini-latest",
    )

    alert_event = await broadcaster(approved_alert)

    assert alert_event.incident_id == approved_alert.incident_id
    assert alert_event.approval_actor == "demo-supervisor"
    assert alert_event.alert_text == approved_alert.alert_text
    assert alert_event.provider == AlertProvider.MISTRAL
    assert alert_event.timestamp == approved_alert.timestamp
    assert alert_event.audio_ref == "assets/audio/mistral-voxtral-alert.wav"
    assert len(requests) == 1
    assert requests[0].model == "voxtral-mini-latest"
    assert requests[0].incident_id == approved_alert.incident_id
    assert requests[0].alert_text == approved_alert.alert_text


async def test_mistral_voxtral_broadcaster_rejects_transcript_drift() -> None:
    async def synthesize_alert(
        request: MistralVoxtralAlertRequest,
    ) -> MistralVoxtralAlertResult:
        return MistralVoxtralAlertResult(
            audio_ref="assets/audio/mistral-voxtral-alert.wav",
            transcript=f"{request.alert_text} Please hurry.",
        )

    broadcaster = build_mistral_voxtral_broadcaster(
        client=synthesize_alert,
        model="voxtral-mini-latest",
    )

    with pytest.raises(ValueError, match="Mistral transcript must match"):
        await broadcaster(make_approved_alert_event())


async def test_mistral_voxtral_result_requires_audio_reference() -> None:
    with pytest.raises(ValueError):
        MistralVoxtralAlertResult(audio_ref="", transcript="approved alert")
