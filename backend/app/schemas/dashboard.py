from pydantic import BaseModel

from app.schemas.agent import AgentOut
from app.schemas.banner import BannerOut
from app.schemas.category import CategoryOut
from app.schemas.homepage import HomepageSectionOut
from app.schemas.inquiry import InquiryOut
from app.schemas.location import LocationOut
from app.schemas.menu import MenuOut
from app.schemas.property import PropertyOut
from app.schemas.settings import SiteSettingsOut


class PropertyStatItem(BaseModel):
    label: str
    count: int


class DashboardStatsOut(BaseModel):
    total_properties: int
    published_properties: int
    draft_properties: int
    pending_properties: int
    total_users: int
    total_agents: int
    total_inquiries: int
    new_inquiries: int
    recent_properties: list[PropertyOut]
    recent_inquiries: list[InquiryOut]
    property_stats_by_type: list[PropertyStatItem]
    property_stats_by_listing_type: list[PropertyStatItem]


class PublicHomepageResponse(BaseModel):
    banners: list[BannerOut]
    sections: list[HomepageSectionOut]
    featured_properties: list[PropertyOut]
    latest_properties: list[PropertyOut]
    popular_locations: list[LocationOut]
    categories: list[CategoryOut]
    featured_agents: list[AgentOut]
    menus: list[MenuOut]
    site_settings: SiteSettingsOut | None = None
