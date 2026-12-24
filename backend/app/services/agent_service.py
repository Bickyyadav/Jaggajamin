from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictException, NotFoundException
from app.models.agent import Agent
from app.repositories.cms_repository import AgentRepository
from app.schemas.agent import AgentCreate, AgentOut, AgentUpdate
from app.utils.slug import generate_unique_slug, slugify

agent_repo = AgentRepository()


async def list_agents(
    db: AsyncSession,
    *,
    active_only: bool = True,
    featured_only: bool = False,
) -> list[AgentOut]:
    agents = await agent_repo.list_agents(
        db,
        active_only=active_only,
        featured_only=featured_only,
    )
    return [AgentOut.model_validate(a) for a in agents]


async def get_agent_by_slug(db: AsyncSession, slug: str) -> AgentOut:
    agent = await agent_repo.get_by_slug(db, slug)
    if agent is None or not agent.is_active:
        raise NotFoundException("Agent not found")
    return AgentOut.model_validate(agent)


async def create_agent(db: AsyncSession, payload: AgentCreate) -> AgentOut:
    if payload.slug:
        slug = slugify(payload.slug)
        if await agent_repo.slug_exists(db, slug):
            raise ConflictException("An agent with this slug already exists")
    else:
        slug = await generate_unique_slug(
            payload.name,
            lambda s, eid=None: agent_repo.slug_exists(db, s, eid),
        )

    data = payload.model_dump(exclude={"slug"})
    agent = Agent(**data, slug=slug)
    db.add(agent)
    await db.commit()
    await db.refresh(agent)
    return AgentOut.model_validate(agent)


async def update_agent(db: AsyncSession, agent_id: UUID, payload: AgentUpdate) -> AgentOut:
    agent = await agent_repo.get_by_id(db, agent_id)
    if agent is None:
        raise NotFoundException("Agent not found")

    data = payload.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"]:
        new_slug = slugify(data["slug"])
        if await agent_repo.slug_exists(db, new_slug, exclude_id=agent_id):
            raise ConflictException("Agent slug already exists")
        data["slug"] = new_slug

    for field, value in data.items():
        setattr(agent, field, value)

    await db.commit()
    await db.refresh(agent)
    return AgentOut.model_validate(agent)


async def delete_agent(db: AsyncSession, agent_id: UUID) -> dict[str, str]:
    agent = await agent_repo.get_by_id(db, agent_id)
    if agent is None:
        raise NotFoundException("Agent not found")
    await db.delete(agent)
    await db.commit()
    return {"message": "Agent deleted successfully"}
