from datetime import timedelta, timezone
import logging

import httpx

from app.core.config import get_settings
from app.schemas.inquiry import InquiryOut

logger = logging.getLogger(__name__)
NEPAL_TZ = timezone(timedelta(hours=5, minutes=45))


def _format_nepal_timestamp(inquiry: InquiryOut) -> str:
    created_at = inquiry.created_at
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)
    local_dt = created_at.astimezone(NEPAL_TZ)
    return local_dt.strftime("%d %b %Y, %I:%M %p NPT")


def format_inquiry_whatsapp_message(inquiry: InquiryOut) -> str:
    """Format a newly submitted inquiry into a clean, readable WhatsApp notification."""
    short_ref = str(inquiry.id).split("-")[0].upper()
    quoted_message = "\n".join(
        f"> {line}" if line.strip() else ">"
        for line in inquiry.message.strip().splitlines()
    )

    lines = [
        "🏡 *NEW INQUIRY RECEIVED*",
        "_JaggaJamin Nepal_",
        "────────────────────",
        f"📌 *Type:* {inquiry.inquiry_type}",
        f"🆔 *Ref:* #{short_ref}",
        f"🕒 *Time:* {_format_nepal_timestamp(inquiry)}",
        "",
        "👤 *Customer Details*",
        f"• *Name:* {inquiry.customer_name}",
        f"• *Phone:* {inquiry.phone}",
        f"• *Email:* {inquiry.email}",
    ]

    if inquiry.property is not None or inquiry.assigned_agent is not None:
        lines.append("")
        if inquiry.property is not None:
            lines.append(f"🏠 *Property:* {inquiry.property.title}")
        if inquiry.assigned_agent is not None:
            lines.append(f"🤝 *Advisor:* {inquiry.assigned_agent.name}")

    lines.extend(
        [
            "",
            "💬 *Message*",
            quoted_message,
            "────────────────────",
            "_Please follow up promptly via call or WhatsApp._",
        ]
    )
    return "\n".join(lines)


async def send_whatsapp_message(message: str, *, number: str | None = None) -> bool:
    """Send a text message through the local whatsapp-service without raising on failure."""
    settings = get_settings()
    if not settings.WHATSAPP_ENABLED:
        return False

    service_url = settings.WHATSAPP_SERVICE_URL.strip().rstrip("/")
    internal_token = settings.WHATSAPP_INTERNAL_TOKEN.strip()
    if not service_url or not internal_token:
        logger.warning(
            "WhatsApp notification skipped: WHATSAPP_SERVICE_URL or WHATSAPP_INTERNAL_TOKEN is not configured."
        )
        return False

    target_number = (number if number is not None else settings.WHATSAPP_NOTIFY_NUMBER).strip()
    payload: dict[str, str] = {"message": message}
    if target_number:
        payload["number"] = target_number

    try:
        async with httpx.AsyncClient(timeout=settings.WHATSAPP_REQUEST_TIMEOUT_SECONDS) as client:
            response = await client.post(
                f"{service_url}/send-message",
                headers={"x-internal-token": internal_token},
                json=payload,
            )
        if response.is_success:
            logger.info("WhatsApp notification delivered (target=%s).", target_number or "default")
            return True

        logger.warning(
            "WhatsApp service returned HTTP %s: %s",
            response.status_code,
            response.text[:300],
        )
        return False
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to send WhatsApp notification: %s", exc)
        return False


async def notify_new_inquiry_whatsapp(inquiry: InquiryOut) -> bool:
    """Send a WhatsApp alert for a newly created inquiry."""
    message = format_inquiry_whatsapp_message(inquiry)
    return await send_whatsapp_message(message)
