def get_pagination_offset(page: int, page_size: int) -> tuple[int, int, int]:
    """Clamp page and page_size and return (page, page_size, offset)."""
    safe_page = max(1, page)
    safe_size = max(1, min(page_size, 100))
    offset = (safe_page - 1) * safe_size
    return safe_page, safe_size, offset
