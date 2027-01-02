/**
 * Public contact addresses published on the website.
 * Deliberately only these five public addresses.
 */
export const contactEmails = [
  {
    label: "General enquiries",
    email: "contact@kryptiq.in",
    purpose: "Anything that does not fit the addresses below.",
  },
  {
    label: "Support",
    email: "support@kryptiq.in",
    purpose: "Help with a course, exam or certificate.",
  },
  {
    label: "Sales",
    email: "sales@kryptiq.in",
    purpose: "Products, services and business enquiries.",
  },
  {
    label: "Careers",
    email: "careers@kryptiq.in",
    purpose: "Internship and job applications.",
  },
  {
    label: "Security",
    email: "security@kryptiq.in",
    purpose: "Report a vulnerability or a security concern.",
  },
] as const;

export const enquiryTopics = [
  "General",
  "Course / certificate support",
  "Sales / business",
  "Careers / internship",
  "Security report",
  "Other",
] as const;
