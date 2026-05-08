from fastapi import APIRouter

from sitewalk.contracts import DemoReplay
from sitewalk.perception import BLOCKED_EXIT_REPLAY

router = APIRouter(prefix="/api", tags=["demo replay"])


@router.get("/demo-replay")
async def get_demo_replay() -> DemoReplay:
    """Return the controlled replay for the primary operations view."""
    return BLOCKED_EXIT_REPLAY
