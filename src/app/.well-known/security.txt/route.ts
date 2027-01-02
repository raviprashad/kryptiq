/** RFC 9116 security.txt — how to report vulnerabilities to kryptiq. */
export function GET() {
  const body = [
    "Contact: mailto:security@kryptiq.in",
    "Policy: https://kryptiq.in/security",
    "Preferred-Languages: en, hi",
    "Canonical: https://kryptiq.in/.well-known/security.txt",
    `Expires: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()}`,
    "",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
