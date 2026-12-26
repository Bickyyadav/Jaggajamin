import { apiFetch } from "@/lib/api/client";
import type { InquiryCreatePublic, InquiryOut } from "@/types/api";

export async function submitPublicInquiry(
  payload: InquiryCreatePublic
): Promise<InquiryOut> {
  return apiFetch<InquiryOut>("/public/inquiries", {
    method: "POST",
    body: JSON.stringify(payload),
    retryOnUnauthorized: true,
  });
}
