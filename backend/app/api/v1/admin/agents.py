from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_permission
from app.db.session import get_db
from app.models.user import User
from app.schemas.agent import AgentCreate, AgentOut, AgentUpdate
from app.schemas.common import MessageResponse
from app.services import agent_service

router = APIRouter(prefix="/agents", tags=["Admin Agents"])


@router.get("", response_model=list[AgentOut])
async def list_agents(
    _: User = Depends(require_permission("agents:manage")),
    db: AsyncSession = Depends(get_db),
) -> list[AgentOut]:
    return await agent_service.list_agents(db, active_only=False)


@router.post("", response_model=AgentOut, status_code=status.HTTP_201_CREATED)
async def create_agent(
    payload: AgentCreate,
    _: User = Depends(require_permission("agents:manage")),
    db: AsyncSession = Depends(get_db),
) -> AgentOut:
    return await agent_service.create_agent(db, payload)


@router.put("/{agent_id}", response_model=AgentOut)
async def update_agent(
    agent_id: UUID,
    payload: AgentUpdate,
    _: User = Depends(require_permission("agents:manage")),
    db: AsyncSession = Depends(get_db),
) -> AgentOut:
    return await agent_service.update_agent(db, agent_id, payload)


@router.delete("/{agent_id}", response_model=MessageResponse)
async def delete_agent(
    agent_id: UUID,
    _: User = Depends(require_permission("agents:manage")),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await agent_service.delete_agent(db, agent_id)
    return MessageResponse(**res)
