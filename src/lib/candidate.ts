export type CandidateDetails = {
  name: string;
  email: string;
  contact: string;
  organisation: string;
};

export type CandidateErrors = Partial<Record<keyof CandidateDetails, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Permissive international phone: optional +, digits/spaces/dashes/parens, 7–15 digits.
const CONTACT_RE = /^\+?[0-9\s\-()]+$/;

export function validateCandidate(input: unknown): {
  details: CandidateDetails | null;
  errors: CandidateErrors;
} {
  const raw = (input ?? {}) as Record<string, unknown>;
  const get = (key: string) =>
    typeof raw[key] === "string" ? (raw[key] as string).trim() : "";

  const details: CandidateDetails = {
    name: get("name").replace(/\s+/g, " "),
    email: get("email"),
    contact: get("contact"),
    organisation: get("organisation").replace(/\s+/g, " "),
  };

  const errors: CandidateErrors = {};

  if (details.name.length < 2 || details.name.length > 80) {
    errors.name = "Enter your full name as it should appear on the certificate.";
  } else if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(details.name)) {
    errors.name = "Name should contain letters, spaces, hyphens or apostrophes only.";
  }

  if (!EMAIL_RE.test(details.email) || details.email.length > 120) {
    errors.email = "Enter a valid email address.";
  }

  const digitCount = details.contact.replace(/\D/g, "").length;
  if (!CONTACT_RE.test(details.contact) || digitCount < 7 || digitCount > 15) {
    errors.contact = "Enter a valid contact number (7–15 digits, country code welcome).";
  }

  if (details.organisation.length < 2 || details.organisation.length > 120) {
    errors.organisation = "Enter your organisation or college.";
  }

  return { details: Object.keys(errors).length ? null : details, errors };
}
