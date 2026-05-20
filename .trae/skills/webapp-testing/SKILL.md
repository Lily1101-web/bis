---
name: "webapp-testing"
description: "Web application testing including unit, integration, E2E, performance, and accessibility testing. Invoke when user needs to write tests, set up testing frameworks, or debug test failures."
---

# Webapp Testing

This skill provides comprehensive web application testing strategies and implementation.

## Capabilities

1. **Unit Testing**: Write focused tests for functions, hooks, and components using Jest, Vitest, React Testing Library, or Vue Test Utils with proper mocking and assertions.
2. **Integration Testing**: Test component interactions, API integration, state management flows, and route transitions with realistic data.
3. **End-to-End (E2E) Testing**: Set up and write Playwright or Cypress tests for critical user journeys including form submissions, authentication flows, and multi-page workflows.
4. **API Testing**: Test REST and GraphQL endpoints with supertest or similar tools, validating status codes, response bodies, headers, and error handling.
5. **Performance Testing**: Measure Core Web Vitals (LCP, FID, CLS), bundle size analysis, and load time optimization with Lighthouse and Web Vitals APIs.
6. **Accessibility Testing**: Run automated a11y audits using axe-core, pa11y, or jest-axe to catch common accessibility violations.
7. **Visual Regression Testing**: Set up screenshot comparison tests to catch unintended visual changes.
8. **Test Infrastructure**: Configure test runners, coverage thresholds, CI integration, and test data factories.

## When to Invoke

- User asks to write tests for a component or feature
- User needs to set up a testing framework or configuration
- User has failing tests that need debugging
- User wants to improve test coverage
- User asks about "testing strategy", "E2E", "Playwright", "Cypress", "Jest", "Vitest"
- User mentions "coverage", "test automation", or "QA"

## Workflow

1. Analyze the codebase to understand what needs testing
2. Identify critical paths and edge cases
3. Choose appropriate testing tools and patterns
4. Write test cases with clear arrange/act/assert structure
5. Set up mocks, fixtures, and test data
6. Configure test runners and coverage reports
7. Integrate with CI/CD pipeline
8. Document testing patterns for the team

## Output Format

- **Test Plan**: What to test and at what level
- **Framework Setup**: Configuration files and dependencies
- **Test Cases**: Organized by feature/component with descriptions
- **Fixtures & Mocks**: Test data and mock implementations
- **CI Configuration**: GitHub Actions or similar workflow files
- **Coverage Report**: Current coverage and improvement targets