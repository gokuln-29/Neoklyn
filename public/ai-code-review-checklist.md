# AI code review checklist

Pull request: 
Reviewer: 
Expected result: 

Add evidence for each check or explain why it does not apply.

- [ ] **Intent.** Describe the expected result in one sentence and compare it with the original request.
- [ ] **Scope.** Read the full diff. Separate unrelated refactors so the reviewer can judge the feature on its own.
- [ ] **Architecture.** Check that the change reuses existing data models and keeps business rules in one place.
- [ ] **Permissions.** Confirm which roles can view or change each record and where the server enforces that decision.
- [ ] **Inputs.** Check how the server handles missing fields, invalid values and unusually long entries.
- [ ] **Private data.** Check that logs, analytics events and browser responses omit credentials and unnecessary customer details.
- [ ] **Dependencies.** Verify that each new package exists, is maintained and serves a purpose the existing stack cannot cover.
- [ ] **Failures.** Describe what the user sees if a database write fails or a connected service stops responding.
- [ ] **Repeated actions.** Confirm that a retry cannot create a second order, booking or customer email.
- [ ] **Tests.** Run the main customer journey and a failure case. For a bug fix, confirm the regression test fails on the old code.
- [ ] **Performance and cost.** Measure database calls and paid API requests for one completed task, including retries.
- [ ] **Release ownership.** Name the reviewer, the signal to monitor after launch and the person who can roll back the change.

## Decision

- [ ] Request changes
- [ ] Approve

Blocking issues and evidence: 

Release owner and rollback plan: 

[NeoKlyn review guide](https://neoklyn.com/insights/ai-code-review-checklist)
