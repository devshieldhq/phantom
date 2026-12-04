# How PHANTOM Used Kiro

PHANTOM's project workflow used Kiro CLI 3.8.0 during project planning and implementation work. The repository keeps the project context in the root `.kiro` directory so the product goals, constraints, and implementation sequence are reviewable.

## Spec-driven project context

The platform requirements define the competition MVP, including public room discovery, authenticated membership, room messaging, a searchable knowledge archive, content reporting, responsive access, and truthful demo data.

The task plan records the implementation sequence and distinguishes code and schema work from end-to-end checks that still require browser verification.

Product steering captures the intended audience and design principles: community ownership, durable knowledge, low-bandwidth resilience, privacy, graceful degradation, and clear attribution.

## Development workflow

Kiro CLI was used as an AI-assisted development interface while shaping the project plan and working through implementation decisions. The spec and steering files provide persistent project context for that work. The project was also validated through TypeScript checks and a production Next.js build in its deployment workflow.

## Custom agent configurations

Four workspace agent configurations are maintained in `.kiro/agents/`: PHANTOM GUARDIAN (read-only security review), PHANTOM ARCHITECT (read-only architecture planning), PHANTOM BUILDER (scoped implementation), and PHANTOM TESTER (read-only QA and test design). The configurations define role prompts and filesystem permissions. Their presence in the repository does not by itself prove that each agent has been invoked successfully or that its reviews, edits, or tests have been completed; those require separate CLI validation and execution evidence.

## What was not used

Agent hooks, MCP integrations, property-based testing, and Kiro powers are not claimed as implemented or used in this workflow. They should only be added to this account after they are configured and verified.

## Verification still required

The deployed application and guest demo need a final browser pass. Authentication, room membership, Supabase Realtime, archive publishing, and content reporting must be tested end to end before those flows are described as fully verified.
