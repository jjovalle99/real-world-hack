from collections.abc import Awaitable, Callable

from pydantic import Field

from sitewalk.contracts import AlertEvent, AlertProvider, ContractModel
from sitewalk.providers.ports import VoiceBroadcaster


class MistralVoxtralAlertRequest(ContractModel):
    """Mistral/Voxtral alert synthesis request."""

    alert_text: str = Field(min_length=1)
    incident_id: str
    model: str


class MistralVoxtralAlertResult(ContractModel):
    """Mistral/Voxtral alert synthesis result."""

    audio_ref: str = Field(min_length=1)
    transcript: str = Field(min_length=1)


type MistralVoxtralClient = Callable[
    [MistralVoxtralAlertRequest],
    Awaitable[MistralVoxtralAlertResult],
]


def build_mistral_voxtral_broadcaster(
    *,
    client: MistralVoxtralClient,
    model: str,
) -> VoiceBroadcaster:
    """Build a Mistral/Voxtral broadcaster behind the voice port."""

    async def broadcast(alert_event: AlertEvent) -> AlertEvent:
        result = await client(
            MistralVoxtralAlertRequest(
                alert_text=alert_event.alert_text,
                incident_id=alert_event.incident_id,
                model=model,
            ),
        )

        if result.transcript != alert_event.alert_text:
            raise ValueError("Mistral transcript must match approved alert text")

        return AlertEvent(
            incident_id=alert_event.incident_id,
            approval_actor=alert_event.approval_actor,
            alert_text=alert_event.alert_text,
            provider=AlertProvider.MISTRAL,
            timestamp=alert_event.timestamp,
            audio_ref=result.audio_ref,
        )

    return broadcast
