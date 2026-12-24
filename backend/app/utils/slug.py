import re
from typing import Awaitable, Callable
from uuid import UUID

_SLUG_CLEAN_RE = re.compile(r"[^a-z0-9]+")


def slugify(text: str) -> str:
    """Convert arbitrary text into a lowercase URL-safe slug."""
    cleaned = _SLUG_CLEAN_RE.sub("-", text.strip().lower()).strip("-")
    return cleaned or "item"


async def generate_unique_slug(
    base_text: str,
    exists_fn: Callable[[str, UUID | None], Awaitable[bool]],
    exclude_id: UUID | None = None,
) -> str:
    """Generate a unique slug by appending an incrementing numeric suffix if needed."""
    base_slug = slugify(base_text)
    candidate = base_slug
    counter = 2
    while await exists_fn(candidate, exclude_id):
        candidate = f"{base_slug}-{counter}"
        counter += 1
    return candidate
