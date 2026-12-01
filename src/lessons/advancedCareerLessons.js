const quiz = (question, options, answer) => ({
  question, options, answer,
  correctMessage: "Correct! Advanced skill unlocked.",
  incorrectMessage: "Not quite. Review the key idea and try again."
});

const lesson = (id, title, level, stage, explanation, task, starterCode, expectedOutput, question, options, answer, project) => ({
  id, title, level, stage, explanation, task, starterCode, expectedOutput,
  quiz: quiz(question, options, answer),
  ...(project ? { project } : {})
});

// These lessons are inserted immediately before each career path's capstone.
export const ADVANCED_CAREER_LESSONS = {
  "developer-foundations": [
    lesson("foundations-testing-strategy", "Build a Practical Testing Strategy", "Intermediate", "7 · Quality engineering",
      "Professional developers test behavior at several levels. Unit tests check small functions, integration tests check connected modules, and end-to-end tests exercise complete user journeys. Start with important risks, test normal and failure cases, and make tests repeatable. A passing test suite is useful evidence, but it does not prove that every possible bug is gone.",
      "Write a short test plan for a sign-up form. Include valid input, missing fields, invalid email, duplicate account, and a network failure.",
      "const cases = [\n  \"valid signup\",\n  \"missing email\",\n  \"invalid email\",\n  \"duplicate account\",\n  \"network failure\"\n];\nconsole.log(cases.length);",
      "5", "Which test is best for checking a single pure function?", ["Unit test", "End-to-end test", "Manual release", "Load balancer"], 0),
    lesson("foundations-code-review", "Review Changes Like a Teammate", "Intermediate", "7 · Quality engineering",
      "A useful code review checks correctness, readability, security, accessibility, and whether tests cover the change. Review the diff rather than judging a developer. Ask specific questions, explain the risk behind a suggestion, and separate required fixes from optional improvements. Small pull requests with clear descriptions are easier to review and safer to merge.",
      "Review a pretend change and list one correctness check, one security check, and one test you would request.",
      "const review = {\n  correctness: \"Check edge cases\",\n  security: \"Validate untrusted input\",\n  tests: \"Cover failure behavior\"\n};\nconsole.log(Object.keys(review).length);",
      "3", "What makes a review comment most useful?", ["A specific observation with its reason", "A personal attack", "A vague demand to rewrite everything", "A comment unrelated to the change"], 0),
    lesson("foundations-ci-release", "Automate Checks Before a Release", "Intermediate", "8 · Delivery and operations",
      "Continuous integration runs repeatable checks when code changes. A pipeline can install dependencies, run tests, lint files, and build an artifact. Keep credentials in the CI platform's secret store, pin important tool versions, and make failures visible. A release should also have a rollback plan and a short record of what changed.",
      "Sketch a pipeline with install, test, build, and release stages. Explain which stages must pass before release.",
      "const pipeline = [\"install\", \"test\", \"build\", \"release\"];\nconsole.log(pipeline.join(\" -> \"));",
      "install -> test -> build -> release", "Which stage should block a release when tests fail?", ["Test", "Release notes", "Screenshot upload", "Optional demo"], 0)
  ],
  frontend: [
    lesson("frontend-typescript", "Add Type Safety with TypeScript", "Advanced", "7 · Scalable frontend",
      "TypeScript adds a static type system to JavaScript. Types describe the shape of values and help catch mistakes before code runs. Model component props and API responses explicitly, prefer narrow types over any, and validate external data at runtime because a TypeScript annotation cannot make an untrusted network response safe.",
      "Define a type for a project card with id, title, and completed fields. Explain which values should be required.",
      "type ProjectCard = {\n  id: string;\n  title: string;\n  completed: boolean;\n};\nconst project: ProjectCard = { id: \"p1\", title: \"Portfolio\", completed: false };\nconsole.log(project.title);",
      "Portfolio", "What does TypeScript primarily add?", ["Static type checking during development", "Automatic database backups", "A browser rendering engine", "Server-side encryption by itself"], 0),
    lesson("frontend-performance", "Measure and Improve UI Performance", "Advanced", "7 · Scalable frontend",
      "Performance work starts with measurement. Use browser profiling and real-user metrics to find slow routes, expensive renders, large images, and blocking scripts. Reduce unnecessary work with sensible component boundaries, memoization only when measured, lazy loading, and optimized assets. Recheck the same metric after each change so an optimization is supported by evidence.",
      "Create a short performance checklist for a portfolio page and identify one metric you would measure before and after an optimization.",
      "const budget = {\n  imageKb: 180,\n  initialJsKb: 250,\n  targetLcpSeconds: 2.5\n};\nconsole.log(budget.targetLcpSeconds);",
      "2.5", "What should guide a performance optimization?", ["Measured evidence from profiling", "The number of comments in code", "A random dependency", "A guess based only on appearance"], 0),
    lesson("frontend-component-tests", "Test Interactive Components", "Advanced", "8 · Frontend quality",
      "Component tests verify what users can observe: accessible names, visible text, enabled states, and responses to interaction. Prefer queries by role and label because they reflect how assistive technology finds controls. Test the important success and error states, and avoid tests that depend on fragile internal implementation details.",
      "Plan a component test for a save button: initial state, click behavior, disabled state while saving, and an error message.",
      "const states = [\"idle\", \"saving\", \"saved\", \"error\"];\nconsole.log(states.join(\", \"));",
      "idle, saving, saved, error", "Which query is generally most resilient for an accessible button?", ["Find by role and accessible name", "Find by generated CSS class", "Find by element position only", "Find by a random internal state variable"], 0)
  ],
  backend: [
    lesson("backend-transactions", "Keep Related Database Changes Consistent", "Advanced", "7 · Data reliability",
      "A database transaction groups related operations into one unit. If every operation succeeds, commit the transaction; if one fails, roll back so partial state is not left behind. Use transactions for workflows such as creating an order and its line items. Understand isolation and keep transactions short to reduce lock contention.",
      "Describe a transaction for creating an order and its items. State what should happen if inserting an item fails.",
      "const transaction = [\"BEGIN\", \"INSERT order\", \"INSERT items\", \"COMMIT\"];\nconsole.log(transaction.length);",
      "4", "What should happen when a required operation inside a transaction fails?", ["Roll back the transaction", "Commit partial data anyway", "Disable foreign keys", "Ignore the error"], 0),
    lesson("backend-indexing", "Choose Indexes and Read Query Plans", "Advanced", "7 · Data reliability",
      "Indexes help a database locate rows without scanning an entire table, but they consume storage and add work to writes. Index columns used often in filters, joins, and sorting after inspecting real query patterns. Use EXPLAIN or the database's query-plan tool to understand scans and joins. Avoid adding indexes blindly; verify that they improve the workload.",
      "Choose a candidate index for a query that filters orders by customer_id and sorts by created_at.",
      "CREATE INDEX orders_customer_created_idx\nON orders (customer_id, created_at DESC);",
      "customer_id, created_at DESC", "What is a trade-off of adding an index?", ["Faster reads can cost storage and slower writes", "It removes the need for authorization", "It guarantees every query is instant", "It encrypts every database column"], 0),
    lesson("backend-observability", "Make Services Observable", "Advanced", "8 · Production reliability",
      "Observability helps explain what a service is doing in production. Structured logs record events with consistent fields, metrics show rates and durations, and traces connect work across services. Include request identifiers and useful error context, but never log passwords, access tokens, or sensitive personal data. Alerts should focus on symptoms that affect users.",
      "Design three safe fields for an API error log and name one field that must never be recorded.",
      "const event = {\n  requestId: \"req-123\",\n  route: \"/api/orders\",\n  status: 500\n};\nconsole.log(event.status);",
      "500", "Which value should never be written to ordinary application logs?", ["A user's access token", "A request identifier", "An HTTP status code", "A route template"], 0)
  ],
  "mobile-apps": [
    lesson("mobile-offline-first", "Design an Offline-First Experience", "Advanced", "7 · Resilient mobile apps",
      "Mobile connections can disappear at any time. An offline-first app stores the minimum data needed for the current experience, shows when content may be stale, and queues safe changes for later synchronization. Define conflict behavior explicitly, avoid silently overwriting newer data, and make retry actions idempotent so reconnecting does not duplicate work.",
      "Plan how a note editor should save locally while offline and synchronize after the device reconnects.",
      "const syncState = { localSaved: true, queued: true, serverSynced: false };\nconsole.log(syncState.queued);",
      "true", "Why should queued sync operations be idempotent?", ["Retries should not duplicate the same change", "They make the app use more battery", "They remove the need for local storage", "They disable conflict handling"], 0),
    lesson("mobile-accessibility", "Make Mobile Interfaces Accessible", "Advanced", "7 · Resilient mobile apps",
      "Accessible mobile interfaces provide meaningful labels, logical reading order, sufficient contrast, scalable text, and touch targets that are easy to activate. Test with screen readers and larger font settings, not only a simulator at default size. Do not communicate status using color alone; include text or another clear signal.",
      "Audit a sign-in screen for labels, focus order, text scaling, contrast, and error announcements.",
      "const checks = [\"labels\", \"focus order\", \"text scaling\", \"contrast\", \"error announcement\"];\nconsole.log(checks.length);",
      "5", "Why should an error not be indicated only by red color?", ["Some users cannot distinguish color alone", "Red text is always too large", "Color disables navigation", "Screen readers cannot read text"], 0),
    lesson("mobile-release-quality", "Prepare a Mobile Release", "Advanced", "8 · Shipping mobile apps",
      "A release candidate needs more than a successful build. Check app permissions, privacy disclosures, crash reporting, supported device sizes, offline behavior, upgrade paths, and store assets. Keep signing credentials outside source control, test the exact release build, and prepare a rollback or staged rollout plan for problems discovered after publishing.",
      "Create a pre-release checklist with security, privacy, device compatibility, and recovery items.",
      "const releaseChecks = [\"permissions\", \"privacy\", \"device tests\", \"signing secrets\", \"rollback plan\"];\nconsole.log(releaseChecks.length);",
      "5", "Where should mobile signing credentials be stored?", ["A secure secret store or protected build environment", "A public repository", "A forum post", "A screenshot in the app"], 0)
  ],
  "full-stack": [
    lesson("fullstack-contracts", "Design Contracts Between Frontend and API", "Advanced", "7 · System integration",
      "A frontend and backend need a shared contract for routes, request fields, response shapes, validation errors, and authentication behavior. Document the contract and keep it versioned. Generate or validate types where practical, but still handle network failures and unexpected responses. Contract tests help catch incompatible changes before they reach users.",
      "Define the success response and validation-error response for a create-task endpoint.",
      "const response = {\n  success: { id: \"task-1\", title: \"Ship feature\" },\n  error: { code: \"title_required\" }\n};\nconsole.log(response.error.code);",
      "title_required", "What do contract tests help detect?", ["Frontend and backend compatibility breaks", "Slow keyboard typing", "Missing image captions only", "A user's Wi-Fi password"], 0),
    lesson("fullstack-deployment", "Plan a Safe Deployment Pipeline", "Advanced", "7 · System integration",
      "A deployment pipeline should build the same artifact that is tested, apply database changes in a controlled order, and provide health checks after release. Use environment-specific configuration and secret stores. Prefer gradual rollout when possible, monitor error rates and latency, and keep a rollback plan that accounts for database migrations that may not be reversible.",
      "Outline build, test, migration, deploy, health-check, and rollback steps for a small web app.",
      "const steps = [\"build\", \"test\", \"migrate\", \"deploy\", \"health check\"];\nconsole.log(steps.join(\" -> \"));",
      "build -> test -> migrate -> deploy -> health check", "Why should a deployment use a health check after release?", ["To verify the live service is responding correctly", "To replace all automated tests", "To expose environment secrets", "To skip monitoring"], 0),
    lesson("fullstack-system-design", "Reason About System Trade-Offs", "Advanced", "8 · Architecture and scale",
      "System design begins with requirements: users, traffic, latency, data consistency, availability, and budget. Draw the simplest architecture that meets those needs, identify bottlenecks, and explain trade-offs. Caching can reduce repeated reads but creates invalidation questions; queues absorb bursts but add eventual consistency. Scale only after measurements show where the system is constrained.",
      "Sketch a small learning app architecture and identify one bottleneck you would measure before adding infrastructure.",
      "const architecture = [\"mobile client\", \"API\", \"database\", \"object storage\"];\nconsole.log(architecture.length);",
      "4", "What is the best starting point for system design?", ["Clarify requirements and constraints", "Choose the most complicated database", "Add microservices immediately", "Optimize without measuring"], 0)
  ]
};
