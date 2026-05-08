import pytest
from asgi_lifespan import LifespanManager
from httpx import ASGITransport, AsyncClient, Response

from sitewalk.api.main import app
from sitewalk.contracts import EvidenceSource, HealthResponse, ProductContract

pytestmark = pytest.mark.anyio


@pytest.fixture
def anyio_backend() -> str:
    return "asyncio"


async def test_app_boots() -> None:
    async with LifespanManager(app):
        pass


async def get_response(path: str) -> Response:
    async with LifespanManager(app):
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://testserver",
        ) as client:
            return await client.get(path)


async def test_health_reports_backend_ready() -> None:
    response = await get_response("/health")

    assert response.status_code == 200
    health = HealthResponse.model_validate(response.json())
    assert health.service == "sitewalk-sentinel-api"
    assert health.status == "ready"
    assert health.version == "0.1.0"


async def test_product_contract_exposes_incident_and_observation_concepts() -> None:
    response = await get_response("/api/product-contract")

    assert response.status_code == 200
    contract = ProductContract.model_validate(response.json())
    assert contract.primary_workflow == "emergency_exit_obstruction"
    assert "blocked" in contract.observation_states
    assert "uncertain" in contract.observation_states
    assert "alert_pending" in contract.incident_states
    assert "closed" in contract.incident_states
    assert contract.reference_evidence_frame.source == EvidenceSource.REPLAY
    assert contract.reference_evidence_frame.image_ref == (
        "assets/demo/reference-blocked.jpg"
    )
    assert contract.reference_evidence_frame.annotations[0].label == "zone_overlap"
    assert [boundary.value for boundary in contract.provider_boundaries] == [
        "perception",
        "incident_reporting",
        "voice",
        "verification",
        "review_export",
    ]
