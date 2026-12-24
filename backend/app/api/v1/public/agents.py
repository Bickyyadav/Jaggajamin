from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.agent import AgentOut
from app.services import agent_service

router = APIRouter(prefix="/agents", tags=["Public Agents"])


@router.get("", response_model=list[AgentOut])
async def list_public_agents(
    featured_only: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
) -> list[AgentOut]:
    return await agent_service.list_agents(
        db,
        active_only=True,
        featured_only=featured_only,
    )


@router.get("/{slug}", response_model=AgentOut)
async def get_public_agent(slug: str, db: AsyncSession = Depends(get_db)) -> AgentOut:
    return await agent_service.get_agent_by_slug(db, slug)
