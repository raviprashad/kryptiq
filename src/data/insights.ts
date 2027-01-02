/**
 * Insights articles. Static, educational content — edit here and redeploy,
 * or move into the admin store later. No news claims; keep it truthful.
 */

export type Insight = {
  slug: string;
  title: string;
  summary: string;
  date: string; // yyyy-mm-dd
  readingMinutes: number;
  sections: { heading: string; paragraphs: string[] }[];
};

export const insights: Insight[] = [
  {
    slug: "ai-security-basics",
    title: "AI security basics: how AI systems get attacked",
    summary:
      "Prompt injection, data poisoning, model theft and why securing AI is not the same as securing ordinary software.",
    date: "2027-01-02",
    readingMinutes: 4,
    sections: [
      {
        heading: "AI fails differently",
        paragraphs: [
          "Ordinary software follows the rules its developers wrote. An AI system — especially a large language model — follows patterns learned from data and instructions given in natural language. That flexibility is its power, and also its attack surface: the boundary between 'instructions' and 'data' is blurry, and attackers live in that blur.",
        ],
      },
      {
        heading: "The attacks that matter most",
        paragraphs: [
          "Prompt injection tricks a model into ignoring its instructions — for example, a document the model reads contains hidden text telling it to reveal its system prompt or call a tool it should not. Data poisoning corrupts training or retrieval data so the model behaves badly later. Model extraction copies a model's behaviour through many queries, and adversarial examples are inputs crafted to make a model misclassify.",
          "None of these need exotic skills to attempt, which is why defence has to be designed in: treat model output as untrusted, give tools least-privilege access, validate inputs and outputs, keep retrieval data governed, and log what the system did so incidents can be investigated.",
        ],
      },
      {
        heading: "Where to learn more",
        paragraphs: [
          "Our free AI Security 101 course walks through these attacks and defences module by module, with quizzes and a certificate exam. It is written for students, developers and security professionals alike.",
        ],
      },
    ],
  },
  {
    slug: "certificate-verification-and-expiry",
    title: "Why our certificates expire — and how verification works",
    summary:
      "Signed verification codes, QR links, expiry dates and revocation: how anyone can check a kryptiq certificate in seconds.",
    date: "2027-01-02",
    readingMinutes: 3,
    sections: [
      {
        heading: "A PDF is easy to fake; a signature is not",
        paragraphs: [
          "Anyone can edit a PDF. So every kryptiq certificate carries a verification code: the certificate details (name, organisation, course, marks, dates, certificate ID) signed with a secret key only kryptiq holds. Change one character and the signature no longer matches.",
          "Scanning the QR code on the certificate, or pasting the code on our verification page, recomputes that signature and shows exactly what was issued. Your email and contact number are never part of the code or the certificate.",
        ],
      },
      {
        heading: "Why expiry dates",
        paragraphs: [
          "Security knowledge ages. A certificate shows what someone knew on the day they passed, so kryptiq certificates carry an expiry date — currently 12 months for AI Security 101. After that date, verification still confirms the certificate is genuine, but clearly marks it EXPIRED, so employers and clients can tell a current credential from a historical one.",
          "Certificates issued before expiry dates existed continue to verify as having no expiry; we do not rewrite history.",
        ],
      },
      {
        heading: "Revocation",
        paragraphs: [
          "If a certificate was obtained dishonestly or issued in error, we can revoke its ID. A revoked certificate fails verification even though its signature is mathematically valid — honesty has to be enforceable, not just cryptographic.",
        ],
      },
    ],
  },
  {
    slug: "responsible-disclosure",
    title: "Responsible disclosure: what to do when you find a vulnerability",
    summary:
      "Found a security bug in someone else's system? How to report it helpfully, stay within the law, and get it fixed.",
    date: "2027-01-02",
    readingMinutes: 4,
    sections: [
      {
        heading: "Stop, note, report",
        paragraphs: [
          "When you find a vulnerability, the helpful path is short: confirm it with the minimum testing needed, write down what you found and how to reproduce it, and report it privately to the owner — most organisations publish a security contact or a security.txt file. Give them reasonable time to fix it before telling the world.",
          "Do not download other people's data to 'prove' the issue, do not modify or delete anything, and do not keep probing once you understand the problem. Curiosity is understandable; harm is not.",
        ],
      },
      {
        heading: "Safe harbour and the law",
        paragraphs: [
          "Unauthorised access to computer systems is an offence under laws such as India's Information Technology Act, even with good intentions. A published responsible-disclosure policy with a safe-harbour promise tells researchers the owner treats good-faith reports as authorised testing. Look for one before you test, and stay inside its scope.",
        ],
      },
      {
        heading: "Our policy",
        paragraphs: [
          "kryptiq welcomes reports at security@kryptiq.in. Our security page explains scope, safe harbour and what to expect. We do not currently run a paid bug bounty, and we say so plainly — gratitude and credit, yes; promises we cannot keep, no.",
        ],
      },
    ],
  },
];
