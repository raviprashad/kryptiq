/**
 * Final-exam question bank. SERVER ONLY — never import this file from a
 * client component. The API serves questions without answers and scores
 * submissions here, so the answer key never reaches the browser bundle.
 */

export type ExamQuestion = {
  id: string;
  module: number;
  question: string;
  options: string[];
  correctOption: string;
};

export const PASS_MARK_PERCENT = 80;

export const examQuestions: ExamQuestion[] = [
  {
    id: "q01",
    module: 1,
    question:
      "A company's AI assistant is tricked through ordinary chat into revealing another customer's order details. No server was breached. What is the best characterisation of this incident?",
    options: [
      "Not a security incident, since no hacking occurred",
      "An AI security incident: the system was manipulated through its intended interface to disclose data",
      "A hardware failure",
      "Only a public-relations issue",
    ],
    correctOption:
      "An AI security incident: the system was manipulated through its intended interface to disclose data",
  },
  {
    id: "q02",
    module: 1,
    question:
      "Which asset list should an AI security review cover for a customer-facing chatbot with refund tools?",
    options: [
      "Only the web server",
      "Training/retrieval data, model, system prompt, tool permissions, outputs and user trust",
      "Only the model's weights",
      "Only user passwords",
    ],
    correctOption:
      "Training/retrieval data, model, system prompt, tool permissions, outputs and user trust",
  },
  {
    id: "q03",
    module: 2,
    question:
      "A developer says: 'Our system prompt tells the model never to reveal internal pricing, so pricing is protected.' The main flaw in this reasoning is…",
    options: [
      "System prompts are too short",
      "Instructions and user input share one token channel; prompt rules are learned behaviour, not enforced privilege",
      "Pricing data cannot be tokenised",
      "Models cannot read system prompts",
    ],
    correctOption:
      "Instructions and user input share one token channel; prompt rules are learned behaviour, not enforced privilege",
  },
  {
    id: "q04",
    module: 2,
    question:
      "An HR assistant uses RAG over all company documents with a single service account. An intern asks about executive salaries and gets an accurate summary. The root cause is…",
    options: [
      "The model hallucinated",
      "Retrieval was not filtered by the requesting user's permissions",
      "The context window was too large",
      "Embeddings were unencrypted",
    ],
    correctOption: "Retrieval was not filtered by the requesting user's permissions",
  },
  {
    id: "q05",
    module: 2,
    question:
      "Which statement about LLM answers is correct?",
    options: [
      "Fluent answers are retrieved from a verified fact base",
      "Answers are next-token predictions; fluency does not guarantee truth",
      "The same prompt always yields the same answer",
      "Confidence in tone indicates accuracy",
    ],
    correctOption: "Answers are next-token predictions; fluency does not guarantee truth",
  },
  {
    id: "q06",
    module: 3,
    question:
      "An attacker hides instructions in a product review. Later, a shopping assistant summarising reviews follows them and recommends the attacker's product. This is…",
    options: [
      "Direct prompt injection",
      "Indirect prompt injection",
      "Data poisoning of training",
      "Model extraction",
    ],
    correctOption: "Indirect prompt injection",
  },
  {
    id: "q07",
    module: 3,
    question:
      "Which design best limits harm if a support bot is successfully prompt-injected?",
    options: [
      "A sterner system prompt",
      "Refunds above a threshold require human approval in a workflow the model cannot invoke",
      "Blocking the word 'ignore'",
      "A larger context window",
    ],
    correctOption:
      "Refunds above a threshold require human approval in a workflow the model cannot invoke",
  },
  {
    id: "q08",
    module: 3,
    question:
      "A CV-screening tool ranks an applicant first because of invisible instruction text in the CV. The most robust fix combines…",
    options: [
      "Asking the model to try harder",
      "Treating CVs as untrusted data, stripping hidden text, evidence-based scoring and human decision-making",
      "Banning PDF uploads",
      "Shortening the job description",
    ],
    correctOption:
      "Treating CVs as untrusted data, stripping hidden text, evidence-based scoring and human decision-making",
  },
  {
    id: "q09",
    module: 4,
    question:
      "A model passes all accuracy tests but misbehaves when a rare phrase appears. This pattern suggests…",
    options: [
      "Distribution shift",
      "A backdoor planted through poisoned training data",
      "Model extraction",
      "A context-window limit",
    ],
    correctOption: "A backdoor planted through poisoned training data",
  },
  {
    id: "q10",
    module: 4,
    question:
      "A team fine-tunes monthly, automatically, on raw support tickets. The principal risk is…",
    options: [
      "Training will be too slow",
      "Unmoderated feedback becomes a poisoning channel and may bake private data into weights",
      "Tickets are too short to learn from",
      "The model will refuse to train",
    ],
    correctOption:
      "Unmoderated feedback becomes a poisoning channel and may bake private data into weights",
  },
  {
    id: "q11",
    module: 4,
    question:
      "Why should API keys and passwords never be placed in a system prompt?",
    options: [
      "They make prompts too long",
      "Anything in the context window may be repeated back to a user who asks cleverly",
      "Models cannot process numbers",
      "It voids the model warranty",
    ],
    correctOption:
      "Anything in the context window may be repeated back to a user who asks cleverly",
  },
  {
    id: "q12",
    module: 5,
    question:
      "An API customer sends millions of grid-like synthetic inputs and records precise probability outputs. They are most likely attempting…",
    options: [
      "Load testing with permission",
      "Model extraction — training a substitute and mapping decision boundaries",
      "Membership inference only",
      "Prompt injection",
    ],
    correctOption:
      "Model extraction — training a substitute and mapping decision boundaries",
  },
  {
    id: "q13",
    module: 5,
    question:
      "Returning a coarse risk band instead of exact probabilities primarily helps by…",
    options: [
      "Making the API faster",
      "Reducing information leaked per query, raising extraction and inference cost",
      "Improving model accuracy",
      "Removing the need for authentication",
    ],
    correctOption:
      "Reducing information leaked per query, raising extraction and inference cost",
  },
  {
    id: "q14",
    module: 5,
    question:
      "Membership inference against a model trained on a clinic's patient data is a privacy problem because…",
    options: [
      "It slows inference",
      "Confirming a person was in that dataset can itself reveal health information",
      "It changes the weights",
      "It requires physical access",
    ],
    correctOption:
      "Confirming a person was in that dataset can itself reveal health information",
  },
  {
    id: "q15",
    module: 6,
    question:
      "Stickers on a road sign cause a vision model to misread it, though humans see the sign clearly. This is an example of…",
    options: [
      "Data poisoning",
      "A physical adversarial example",
      "Model inversion",
      "Distribution shift only",
    ],
    correctOption: "A physical adversarial example",
  },
  {
    id: "q16",
    module: 6,
    question:
      "A fraud model's lab accuracy stays high but production performance decays as fraud patterns evolve. The team should…",
    options: [
      "Trust the lab result",
      "Monitor input drift and outcome quality, retrain/evaluate on current data, and use fallbacks",
      "Hide the model",
      "Increase the context window",
    ],
    correctOption:
      "Monitor input drift and outcome quality, retrain/evaluate on current data, and use fallbacks",
  },
  {
    id: "q17",
    module: 6,
    question:
      "For a high-consequence automated decision, the soundest design is…",
    options: [
      "One model, no oversight, for speed",
      "Layered signals with abstention to a human when uncertain",
      "Keeping the model secret",
      "Disabling logging to save cost",
    ],
    correctOption: "Layered signals with abstention to a human when uncertain",
  },
  {
    id: "q18",
    module: 7,
    question:
      "An agent is given a tool 'run_sql(any_query)' with admin credentials. The core design error is…",
    options: [
      "SQL is outdated",
      "Excessive agency: tools must be narrow, typed, validated and least-privilege",
      "Agents should never use tools",
      "The tool name is too short",
    ],
    correctOption:
      "Excessive agency: tools must be narrow, typed, validated and least-privilege",
  },
  {
    id: "q19",
    module: 7,
    question:
      "Model output is inserted into a web page without sanitisation. The resulting risk is…",
    options: [
      "Slower page loads",
      "Classic web attacks such as XSS, because model output is untrusted input",
      "Better SEO",
      "Model extraction",
    ],
    correctOption:
      "Classic web attacks such as XSS, because model output is untrusted input",
  },
  {
    id: "q20",
    module: 7,
    question:
      "Before sending sensitive data to a third-party model API, a team must check…",
    options: [
      "Only the price",
      "Retention and training-use terms, region, sub-processors and data-protection duties",
      "The model's parameter count",
      "Whether the API supports emojis",
    ],
    correctOption:
      "Retention and training-use terms, region, sub-processors and data-protection duties",
  },
  {
    id: "q21",
    module: 8,
    question:
      "Which pairing is correct?",
    options: [
      "OWASP LLM Top 10 — an EU statute",
      "NIST AI RMF — Govern/Map/Measure/Manage risk lifecycle; OWASP LLM Top 10 — concrete LLM app risks",
      "ISO/IEC 42001 — a model architecture",
      "EU AI Act — a voluntary blog post",
    ],
    correctOption:
      "NIST AI RMF — Govern/Map/Measure/Manage risk lifecycle; OWASP LLM Top 10 — concrete LLM app risks",
  },
  {
    id: "q22",
    module: 8,
    question:
      "A company deploys AI CV screening with no owner, no bias testing and no candidate notice. The primary failure is…",
    options: [
      "The model was too small",
      "Absent governance: accountability, documentation and human oversight",
      "Insufficient GPU capacity",
      "Too much transparency",
    ],
    correctOption:
      "Absent governance: accountability, documentation and human oversight",
  },
  {
    id: "q23",
    module: 9,
    question:
      "After a model upgrade, answer quality rises but injection resistance quietly falls. What practice would have caught this?",
    options: [
      "Annual audits only",
      "Adversarial evaluation suites run on every model/prompt/data change",
      "User testimonials",
      "Larger marketing claims",
    ],
    correctOption:
      "Adversarial evaluation suites run on every model/prompt/data change",
  },
  {
    id: "q24",
    module: 9,
    question:
      "Production monitoring for an LLM assistant should capture, with privacy-aware retention…",
    options: [
      "Only server uptime",
      "Prompts, retrieved sources, tool calls, outputs, abuse patterns and drift/quality metrics",
      "Users' passwords",
      "Nothing at all",
    ],
    correctOption:
      "Prompts, retrieved sources, tool calls, outputs, abuse patterns and drift/quality metrics",
  },
  {
    id: "q25",
    module: 10,
    question:
      "An agent has begun sending unauthorised emails after reading a manipulated inbox. The best immediate response sequence is…",
    options: [
      "Wait for the next model release, then investigate",
      "Contain (disable tools/revoke credentials), preserve prompts/tool-call logs, scope affected users, then fix and add evaluation cases",
      "Delete all logs and restart",
      "Publicly blame the AI",
    ],
    correctOption:
      "Contain (disable tools/revoke credentials), preserve prompts/tool-call logs, scope affected users, then fix and add evaluation cases",
  },
];
