const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_PATTERN = /(?:\+?\d[\d ().-]{7,}\d)/;
const SECRET_PATTERN = /(?:password|passcode|api[_ -]?key|access[_ -]?token|secret)\s*[:=]\s*\S+/i;
const PERSONAL_DATA_REQUEST = /(?:send|share|post|dm|message)\s+(?:me\s+)?(?:your|the)\s+(?:password|passcode|phone number|email address|api key)/i;
const SPAM_PHRASES = /(free money|guaranteed profit|click here to claim|limited time offer)/ig;

export function assessForumContent({ title, body }) {
  const cleanTitle = String(title || "").trim();
  const cleanBody = String(body || "").trim();
  if (cleanTitle.length < 5 || cleanTitle.length > 100) {
    return { ok: false, status: "pending", flags: [], message: "Titles must be 5–100 characters." };
  }
  if (cleanBody.length < 10 || cleanBody.length > 5000) {
    return { ok: false, status: "pending", flags: [], message: "Messages must be 10–5,000 characters." };
  }

  const content = cleanTitle + "\n" + cleanBody;
  const flags = [];
  if (EMAIL_PATTERN.test(content)) flags.push("Possible personal email address");
  if (PHONE_PATTERN.test(content)) flags.push("Possible phone number");
  if (SECRET_PATTERN.test(content)) flags.push("Possible exposed password, token, or secret");
  if (PERSONAL_DATA_REQUEST.test(content)) flags.push("Request for private account information");
  if ((content.match(/https?:\/\//gi) || []).length > 3) flags.push("Too many external links");
  if ((content.match(SPAM_PHRASES) || []).length > 0) flags.push("Possible promotional spam");
  if (/(.)\1{12,}/.test(content)) flags.push("Repeated characters that look like spam");

  return {
    ok: true,
    status: flags.length ? "pending" : "published",
    flags,
    message: flags.length
      ? "This post was sent to moderators for a quick safety check."
      : "Your post is live in the community."
  };
}
