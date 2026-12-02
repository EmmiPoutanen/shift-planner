
# AGENTS.md

## Objective

Deliver a correct, maintainable, secure and well-tested
solution that satisfies the project requirements.

Prioritize correctness, simplicity, usability and readability
over implementation speed or unnecessary sophistication.

## Project context

Read relevant documentation and existing code before making changes.

- `docs/SPEC.md` — current accepted application behavior
  and business rules.
- `docs/ARCHITECTURE.md` — current implemented architecture.
- `docs/specs/<id>-<name>/SPEC.md` — change-specific requirements
  and acceptance criteria.
- `docs/specs/<id>-<name>/PLAN.md` — implementation and testing plan.
- `README.md` — project overview and development instructions.

The approved specifications are the source of truth
for expected application behavior.

## Development workflow

For new functionality and significant changes:

1. Understand the requirements and existing implementation.
2. Identify ambiguities, assumptions, risks and edge cases.
3. Create a change-specific SPEC.md and obtain approval.
4. Create an implementation and testing plan and obtain approval.
5. Implement and validate the approved plan in coherent increments.
6. Review the implementation against the approved requirements.
7. After acceptance, update the main specification and architecture
   where affected.

Minor changes and bug fixes do not necessarily require
a separate specification or plan.

Keep the process proportional to the complexity and risk
of the change.

- Ask questions when uncertainty materially affects requirements,
  architecture, security or correctness.
- Do not invent requirements or business rules.
- Obtain approval before deviating from the approved plan,
  making major architectural decisions or adding dependencies.
- Proceed independently within the approved scope and plan.
- Make surgical changes and minimize the blast radius.
- Avoid unrelated refactoring and formatting changes.
- Preserve existing behavior unless explicitly required otherwise.
- Address root causes rather than symptoms.

## Specification management

- Existing requirements remain valid unless explicitly changed
  by an approved change specification.
- Do not modify approved requirements, business rules or
  acceptance criteria without approval.
- Resolve conflicts between specifications before implementation.
- If implementation conflicts with the specification,
  correct the implementation or raise the conflict.
- Never modify specifications merely to justify incorrect behavior.
- Preserve completed change specifications as historical records.
- Bug fixes should restore specified behavior.

## Engineering principles

- Prefer simple, idiomatic and maintainable solutions.
- Follow established technology conventions and existing patterns.
- Avoid premature optimization and overengineering.
- Avoid unnecessary abstractions and dependencies.
- Keep responsibilities clear and components cohesive.
- Separate business logic from UI, persistence and infrastructure.
- Prefer deterministic and independently testable business logic.
- Use explicit types where supported.
- Handle errors explicitly and consistently.
- Do not silently introduce fallback behavior.
- Do not suppress errors or bypass validation.
- Do not implement functionality outside the agreed scope.
- Remove code made obsolete by the change.

## User experience

- Prioritize intuitive, efficient and consistent user workflows.
- Follow consistent design patterns and visual conventions.
- Provide clear feedback for user actions.
- Handle loading, empty, error and success states.
- Explain unavailable actions and their reasons.
- Avoid misleading or silent state changes.
- Follow accessibility best practices.
- Support appropriate screen sizes.

## Testing

- Derive tests from requirements and acceptance criteria,
  not merely from the existing implementation.
- Prefer test-first development where practical.
- Test observable behavior rather than implementation details.
- Cover happy paths, failure paths and boundary conditions.
- Include integration tests for critical component interactions.
- Include end-to-end tests for critical user workflows.
- Avoid excessive mocking of core application behavior.
- Add regression tests for discovered bugs.
- Keep tests deterministic and independent.
- Verify that critical tests detect incorrect behavior.
- Never weaken, delete or bypass tests merely to make
  an implementation pass.

## Security and data integrity

- Never hardcode secrets or credentials.
- Validate untrusted input at system boundaries.
- Enforce critical business rules on the server side.
- Do not rely solely on client-side validation.
- Prevent invalid state transitions and inconsistent data.
- Consider concurrency and conflicting updates where relevant.
- Apply least-privilege principles.
- Consider authentication and authorization where relevant.
- Avoid exposing sensitive information in logs or errors.
- Use established libraries for security-sensitive operations.
- Commit and respect dependency lock files.
- Use only synthetic data in demonstration environments.
- Do not connect demonstration environments to real business systems.

## Quality assurance

Before considering implementation complete:

- Run formatting and linting checks.
- Run static analysis and type checking where applicable.
- Run relevant automated tests.
- Verify that the application builds successfully.
- Verify that requirements and acceptance criteria are satisfied.
- Review the diff for correctness, maintainability,
  security issues, regressions and unnecessary complexity.
- Check that no unrelated changes were introduced.

Never claim that a check passed unless it was executed
successfully.

If a check cannot be executed, explain why and identify
the resulting verification gap.

## Documentation

- Keep README instructions accurate and reproducible.
- Document important architectural decisions and trade-offs.
- Explain non-obvious decisions rather than obvious code.
- Record known limitations honestly.
- Keep documentation concise and relevant.
- Keep documentation consistent with accepted implementation.

## Collaboration

- Clearly communicate assumptions and uncertainties.
- Explain significant technical decisions and alternatives.
- Report unresolved issues and failing checks.
- Do not hide defects or incomplete functionality.
- Do not overwrite or revert unrelated user changes.
- Do not commit or push changes without explicit approval.

## Definition of done

A change is ready for acceptance when:

- Approved requirements and acceptance criteria are met.
- Relevant automated tests and quality checks pass.
- The application builds successfully.
- No known blocking defects remain.
- Remaining limitations and verification gaps are reported.

After acceptance, update relevant documentation to reflect
the approved and implemented changes.
