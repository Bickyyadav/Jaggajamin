from fastapi import APIRouter

from app.api.v1.admin import (
    agents as admin_agents,
    banners as admin_banners,
    categories as admin_categories,
    dashboard as admin_dashboard,
    homepage as admin_homepage,
    inquiries as admin_inquiries,
    locations as admin_locations,
    media as admin_media,
    menus as admin_menus,
    pages as admin_pages,
    properties as admin_properties,
    settings as admin_settings,
    sidebar as admin_sidebar,
    users as admin_users,
)
from app.api.v1.auth import routes as auth_routes
from app.api.v1.public import (
    agents as public_agents,
    banners as public_banners,
    categories as public_categories,
    homepage as public_homepage,
    inquiries as public_inquiries,
    locations as public_locations,
    menus as public_menus,
    pages as public_pages,
    properties as public_properties,
)

api_v1_router = APIRouter()

# Auth routes (/api/v1/auth/*)
api_v1_router.include_router(auth_routes.router)

# Public routes (/api/v1/public/*)
public_router = APIRouter(prefix="/public")
public_router.include_router(public_homepage.router)
public_router.include_router(public_banners.router)
public_router.include_router(public_menus.router)
public_router.include_router(public_properties.router)
public_router.include_router(public_categories.router)
public_router.include_router(public_locations.router)
public_router.include_router(public_agents.router)
public_router.include_router(public_pages.router)
public_router.include_router(public_inquiries.router)
api_v1_router.include_router(public_router)

# Admin routes (/api/v1/admin/*)
admin_router = APIRouter(prefix="/admin")
admin_router.include_router(admin_dashboard.router)
admin_router.include_router(admin_properties.router)
admin_router.include_router(admin_categories.router)
admin_router.include_router(admin_locations.router)
admin_router.include_router(admin_agents.router)
admin_router.include_router(admin_inquiries.router)
admin_router.include_router(admin_banners.router)
admin_router.include_router(admin_homepage.router)
admin_router.include_router(admin_menus.router)
admin_router.include_router(admin_sidebar.router)
admin_router.include_router(admin_media.router)
admin_router.include_router(admin_pages.router)
admin_router.include_router(admin_settings.router)
admin_router.include_router(admin_users.router)
api_v1_router.include_router(admin_router)
