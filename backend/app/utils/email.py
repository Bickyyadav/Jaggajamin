from app.integrations.email_provider import send_email_message


async def send_inquiry_notification(
    *,
    recipient_email: str,
    customer_name: str,
    property_title: str | None,
    message: str,
) -> bool:
    subject = (
        f"New Property Inquiry: {property_title}"
        if property_title
        else "New General Inquiry - JaggaJamin Nepal"
    )
    body = (
        f"You have received a new inquiry from {customer_name}.\n\n"
        f"Property: {property_title or 'General Inquiry'}\n\n"
        f"Message:\n{message}\n"
    )
    return await send_email_message(recipient_email, subject, body)
