from collections.abc import AsyncGenerator
import os
from pathlib import Path
import tempfile

from httpx import ASGITransport, AsyncClient
import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

# Configure test settings before importing app modules
_TEST_UPLOAD_DIR = tempfile.mkdtemp(prefix="jjn_uploads_")
os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///:memory:")
os.environ.setdefault("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-at-least-32-bytes-long")
os.environ.setdefault("JWT_REFRESH_SECRET_KEY", "test-refresh-key-at-least-32-bytes-long")
os.environ["UPLOAD_DIR"] = _TEST_UPLOAD_DIR
os.environ["CLOUDINARY_URL"] = ""
os.environ["CLOUDINARY_CLOUD_NAME"] = ""
os.environ["CLOUDINARY_API_KEY"] = ""
os.environ["CLOUDINARY_API_SECRET"] = ""
os.environ["WHATSAPP_ENABLED"] = "false"

from app.core.constants import UserRole  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.init_db import seed_default_site_settings, seed_roles_and_permissions  # noqa: E402
from app.db.session import get_db  # noqa: E402
from app.main import create_application  # noqa: E402
from app.models.user import User  # noqa: E402


@pytest_asyncio.fixture()
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", future=True)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(
        bind=engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
    )
    async with session_factory() as session:
        roles = await seed_roles_and_permissions(session)
        await seed_default_site_settings(session)

        # Seed the single admin and a customer for RBAC tests
        admin_user = User(
            full_name="Test Admin",
            email="admin@test.com",
            phone="+977-9800000001",
            hashed_password=hash_password("AdminPass123!"),
            is_active=True,
            is_verified=True,
            roles=[roles[UserRole.ADMIN.value]],
        )
        customer_user = User(
            full_name="Test Customer",
            email="customer@test.com",
            phone="+977-9800000002",
            hashed_password=hash_password("CustomerPass123!"),
            is_active=True,
            is_verified=True,
            roles=[roles[UserRole.CUSTOMER.value]],
        )
        session.add_all([admin_user, customer_user])
        await session.commit()

        yield session

    await engine.dispose()


@pytest_asyncio.fixture()
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    app = create_application()

    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as async_client:
        yield async_client


@pytest_asyncio.fixture()
async def admin_client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    app = create_application()

    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as async_client:
        res = await async_client.post(
            "/api/v1/auth/admin/login",
            json={"email": "admin@test.com", "password": "AdminPass123!"},
        )
        assert res.status_code == 200
        yield async_client


@pytest_asyncio.fixture()
async def customer_client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    app = create_application()

    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as async_client:
        res = await async_client.post(
            "/api/v1/auth/login",
            json={"email": "customer@test.com", "password": "CustomerPass123!"},
        )
        assert res.status_code == 200
        yield async_client
