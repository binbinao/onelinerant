# Project Context

## Purpose
This project follows OpenSpec-driven development methodology, using specification-first approach to ensure clear requirements, maintainable code, and predictable behavior. All features and changes are defined through OpenSpec specifications before implementation.

## Tech Stack
- **Runtime**: Node.js >= 20.19.0
- **Language**: TypeScript (primary), JavaScript (when appropriate)
- **Package Manager**: npm (with corepack support for pnpm/yarn if needed)
- **Development Tools**: OpenSpec CLI for spec management
- **Testing**: [To be determined based on project needs - e.g., Vitest, Jest, or Mocha]
- **Linting/Formatting**: ESLint, TypeScript ESLint (when applicable)

## Project Conventions

### Code Style
- **Simplicity First**: Default to <100 lines of new code per feature
- **Single-file implementations**: Use single files until proven insufficient
- **Naming**: Use clear, descriptive names following domain language
- **TypeScript**: Prefer explicit types over `any`, use interfaces for contracts
- **Formatting**: Use consistent indentation (2 spaces), trailing commas in multi-line structures
- **Comments**: Focus on "why" rather than "what", avoid obvious comments

### Architecture Patterns
- **Spec-Driven Development**: All features start with OpenSpec specifications
- **Capability-Based Organization**: Group related functionality by capability (verb-noun naming)
- **Minimal Abstraction**: Avoid frameworks and abstractions without clear justification
- **Proven Patterns**: Choose boring, well-tested patterns over novel approaches
- **Single Responsibility**: Each capability should have one clear purpose (10-minute understandability rule)

### Testing Strategy
- **Spec Validation**: All changes must pass `openspec validate --strict --no-interactive`
- **Requirement Coverage**: Every requirement must have at least one scenario
- **Test Types**: [Unit tests for logic, integration tests for workflows - to be specified per capability]
- **Test Location**: Co-locate tests with implementation or in dedicated test directories

### Git Workflow
- **Branch Strategy**: Feature branches for changes, main/master for stable specs
- **Commit Conventions**: 
  - Use verb-led prefixes: `add-`, `update-`, `remove-`, `refactor-`
  - Reference change IDs: `feat(change-id): description`
  - Separate commits for proposal, implementation, and archive stages
- **Change Management**: 
  - Proposals in `openspec/changes/[change-id]/`
  - Archive completed changes to `openspec/changes/archive/`
  - Keep specs in `openspec/specs/` as source of truth

## Domain Context
[Add domain-specific knowledge that AI assistants need to understand]
- This project uses OpenSpec for all feature development
- Capabilities are organized by single, focused purpose
- Changes follow three-stage workflow: Proposal → Implementation → Archive

## Important Constraints
- **Simplicity Over Complexity**: Add complexity only when:
  - Performance data shows current solution is too slow
  - Concrete scale requirements exist (>1000 users, >100MB data)
  - Multiple proven use cases require abstraction
- **No Implementation Without Spec**: All features must have OpenSpec specifications before coding
- **Validation Required**: All changes must pass strict validation before approval
- **Breaking Changes**: Must be explicitly marked and documented in proposals
- **Approval Gate**: Do not start implementation until proposal is reviewed and approved

## External Dependencies
- **OpenSpec CLI**: `@fission-ai/openspec` (v0.20.0+) - Required for spec management
- **Node.js**: >= 20.19.0 - Runtime requirement
- [Add other external services, APIs, or systems as needed]
