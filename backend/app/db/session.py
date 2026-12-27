from collections.abc import AsyncGenerator, Awaitable, Callable
import logging
from typing import TypeVar

from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings

logger = logging.getLogger(__name__)

_engine: AsyncEngine | None = None
_session_factory: async_sessionmaker[AsyncSession] | None = None


def get_engine() -> AsyncEngine:
    """Return the shared SQLAlchemy AsyncEngine instance."""
    global _engine
    if _engine is None:
        settings = get_settings()
        engine_kwargs: dict = {
            "echo": settings.DB_ECHO,
            "future": True,
        }
        if not settings.DATABASE_URL.startswith("sqlite"):
            # Recycle pooled connections before Neon/cloud idle timeouts without paying a pre-ping RTT per checkout.
            engine_kwargs["pool_recycle"] = 240
            engine_kwargs["pool_size"] = 10
            engine_kwargs["max_overflow"] = 20
        _engine = create_async_engine(settings.DATABASE_URL, **engine_kwargs)
    return _engine


def get_session_factory() -> async_sessionmaker[AsyncSession]:
    """Return the shared async_sessionmaker bound to the engine."""
    global _session_factory
    if _session_factory is None:
        _session_factory = async_sessionmaker(
            bind=get_engine(),
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=False,
        )
    return _session_factory


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency providing a scoped AsyncSession per request."""
    session_factory = get_session_factory()
    async with session_factory() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise



T = TypeVar("T")


def create_pooled_session_factory(bind: AsyncEngine) -> async_sessionmaker[AsyncSession]:
    """Create a short-lived session factory sharing an existing AsyncEngine pool."""
    return async_sessionmaker(
        bind=bind,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
    )


async def run_with_pooled_session(
    session_factory: async_sessionmaker[AsyncSession],
    fn: Callable[[AsyncSession], Awaitable[T]],
) -> T:
    """Execute an async query helper inside its own pooled AsyncSession."""
    async with session_factory() as session:
        return await fn(session)


async def dispose_engine() -> None:
    """Close database connection pool cleanly on application shutdown."""
    global _engine, _session_factory
    if _engine is not None:
        await _engine.dispose()
        _engine = None
        _session_factory = None
        logger.info("Disposed SQLAlchemy async engine.")
