from typing import Any

from fastapi import HTTPException, status


class AppException(HTTPException):
    """Base application exception mapped directly to HTTP status responses."""

    def __init__(
        self,
        status_code: int,
        detail: str,
        code: str = "app_error",
        headers: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(status_code=status_code, detail=detail, headers=headers)
        self.code = code


class NotFoundException(AppException):
    def __init__(self, detail: str = "Resource not found") -> None:
        super().__init__(status.HTTP_404_NOT_FOUND, detail, code="not_found")


class ConflictException(AppException):
    def __init__(self, detail: str = "Resource already exists") -> None:
        super().__init__(status.HTTP_409_CONFLICT, detail, code="conflict")


class UnauthorizedException(AppException):
    def __init__(self, detail: str = "Authentication required") -> None:
        super().__init__(
            status.HTTP_401_UNAUTHORIZED,
            detail,
            code="unauthorized",
            headers={"WWW-Authenticate": "Bearer"},
        )


class ForbiddenException(AppException):
    def __init__(self, detail: str = "Insufficient permissions") -> None:
        super().__init__(status.HTTP_403_FORBIDDEN, detail, code="forbidden")


class BadRequestException(AppException):
    def __init__(self, detail: str = "Invalid request") -> None:
        super().__init__(status.HTTP_400_BAD_REQUEST, detail, code="bad_request")
