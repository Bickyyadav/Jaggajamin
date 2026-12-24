from email.message import EmailMessage
import logging
import smtplib

from starlette.concurrency import run_in_threadpool

from app.core.config import get_settings

logger = logging.getLogger(__name__)


def _send_smtp_sync(to_email: str, subject: str, body: str) -> None:
    settings = get_settings()
    msg = EmailMessage()
    msg["From"] = settings.SMTP_FROM_EMAIL
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
        server.starttls()
        if settings.SMTP_USER and settings.SMTP_PASSWORD:
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.send_message(msg)


async def send_email_message(to_email: str, subject: str, body: str) -> bool:
    """Send an email if SMTP is configured; otherwise log cleanly and return False."""
    settings = get_settings()
    if not settings.SMTP_HOST.strip():
        logger.info("SMTP not configured; skipping email to %s (%s).", to_email, subject)
        return False
    try:
        await run_in_threadpool(_send_smtp_sync, to_email, subject, body)
        return True
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to send email to %s: %s", to_email, exc)
        return False
