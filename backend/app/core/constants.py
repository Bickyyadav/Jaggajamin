from enum import StrEnum


class UserRole(StrEnum):
    ADMIN = "admin"
    CUSTOMER = "customer"


ADMIN_PANEL_ROLES = {
    UserRole.ADMIN.value,
}


class PropertyType(StrEnum):
    HOUSE = "House"
    LAND = "Land"
    APARTMENT = "Apartment"
    COMMERCIAL = "Commercial"
    OFFICE = "Office"
    SHOP = "Shop"
    FLAT = "Flat"
    VILLA = "Villa"


class ListingType(StrEnum):
    FOR_SALE = "For Sale"
    FOR_RENT = "For Rent"
    FOR_LEASE = "For Lease"


class PropertyStatus(StrEnum):
    DRAFT = "Draft"
    PENDING = "Pending"
    PUBLISHED = "Published"
    REJECTED = "Rejected"
    ARCHIVED = "Archived"


class AreaUnit(StrEnum):
    ROPANI = "Ropani"
    AANA = "Aana"
    PAISA = "Paisa"
    DAAM = "Daam"
    BIGHA = "Bigha"
    KATTHA = "Kattha"
    DHUR = "Dhur"
    SQ_FT = "Sq. Ft."
    SQ_M = "Sq. Meter"


class FurnishingStatus(StrEnum):
    UNFURNISHED = "Unfurnished"
    SEMI_FURNISHED = "Semi-Furnished"
    FULLY_FURNISHED = "Fully Furnished"


class FacingDirection(StrEnum):
    EAST = "East"
    WEST = "West"
    NORTH = "North"
    SOUTH = "South"
    NORTH_EAST = "North-East"
    NORTH_WEST = "North-West"
    SOUTH_EAST = "South-East"
    SOUTH_WEST = "South-West"


class OwnershipType(StrEnum):
    FREEHOLD = "Freehold"
    LEASEHOLD = "Leasehold"
    JOINT = "Joint"
    COMPANY = "Company"


class PropertyCondition(StrEnum):
    BRAND_NEW = "Brand New"
    LIKE_NEW = "Like New"
    GOOD = "Good"
    NEEDS_RENOVATION = "Needs Renovation"
    UNDER_CONSTRUCTION = "Under Construction"


class LocationType(StrEnum):
    PROVINCE = "Province"
    DISTRICT = "District"
    MUNICIPALITY = "Municipality"
    AREA = "Area"


class InquiryType(StrEnum):
    GENERAL = "General"
    PROPERTY_INQUIRY = "Property Inquiry"
    SCHEDULE_VISIT = "Schedule Visit"
    CALLBACK = "Callback"
    AGENT_CONTACT = "Agent Contact"


class InquiryStatus(StrEnum):
    NEW = "New"
    CONTACTED = "Contacted"
    IN_PROGRESS = "In Progress"
    COMPLETED = "Completed"
    CLOSED = "Closed"


class HomepageSectionType(StrEnum):
    HERO_BANNER = "hero_banner"
    FEATURED_CATEGORIES = "featured_categories"
    SEARCH_PROPERTIES = "search_properties"
    FEATURED_PROPERTIES = "featured_properties"
    LATEST_PROPERTIES = "latest_properties"
    POPULAR_LOCATIONS = "popular_locations"
    FEATURED_AGENTS = "featured_agents"
    PROMOTIONAL_SECTION = "promotional_section"
    TESTIMONIALS = "testimonials"


class MenuLocation(StrEnum):
    HEADER = "header"
    FOOTER = "footer"
    MOBILE = "mobile"


class SidebarPosition(StrEnum):
    LEFT = "left"
    RIGHT = "right"


class SidebarWidgetType(StrEnum):
    FEATURED_LISTINGS = "featured_listings"
    CATEGORIES = "categories"
    LOCATIONS = "locations"
    PROMO_BANNER = "promo_banner"
    QUICK_INQUIRY = "quick_inquiry"
    CUSTOM_HTML = "custom_html"
    AGENT_SPOTLIGHT = "agent_spotlight"


class PageStatus(StrEnum):
    DRAFT = "Draft"
    PUBLISHED = "Published"
    ARCHIVED = "Archived"


# Permission catalog: (code, name, module, description)
PERMISSION_CATALOG: list[tuple[str, str, str, str]] = [
    ("dashboard:view", "View Dashboard", "dashboard", "Access admin dashboard overview"),
    ("properties:read", "Read Properties", "properties", "View all property listings"),
    ("properties:create", "Create Properties", "properties", "Create property listings"),
    ("properties:update", "Update Properties", "properties", "Edit property listings"),
    ("properties:delete", "Delete Properties", "properties", "Delete property listings"),
    ("properties:publish", "Publish Properties", "properties", "Change property status and featured state"),
    ("categories:manage", "Manage Categories", "categories", "Create, update, and delete categories"),
    ("locations:manage", "Manage Locations", "locations", "Create, update, and delete locations"),
    ("agents:manage", "Manage Agents", "agents", "Create, update, and delete agents"),
    ("inquiries:read", "Read Inquiries", "inquiries", "View customer inquiries"),
    ("inquiries:manage", "Manage Inquiries", "inquiries", "Update inquiry status and assign agents"),
    ("homepage:manage", "Manage Homepage", "homepage", "Manage homepage sections and ordering"),
    ("banners:manage", "Manage Banners", "banners", "Create, update, and delete banners"),
    ("menus:manage", "Manage Menus", "menus", "Manage navigation menus and menu items"),
    ("sidebar:manage", "Manage Sidebar", "sidebar", "Manage sidebar widgets"),
    ("pages:manage", "Manage Pages", "pages", "Create, update, and delete CMS pages"),
    ("media:manage", "Manage Media", "media", "Upload, browse, and delete media assets"),
    ("settings:manage", "Manage Settings", "settings", "Update website settings and SEO defaults"),
    ("users:read", "Read Users", "users", "View user accounts"),
    ("users:manage", "Manage Users", "users", "Create, update, or activate customer user accounts"),
]

ALL_PERMISSION_CODES = [item[0] for item in PERMISSION_CATALOG]

DEFAULT_ROLE_PERMISSIONS: dict[str, list[str]] = {
    UserRole.ADMIN.value: ALL_PERMISSION_CODES,
    UserRole.CUSTOMER.value: [],
}
