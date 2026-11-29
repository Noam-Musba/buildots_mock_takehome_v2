# Take-home assignment — Crew scheduling

You are joining an existing frontend codebase used by construction-site coordinators.

The application currently lists scheduled crew shifts and supports filtering by site.

Your task is to add create/edit scheduling flows without rewriting the application.

## Timebox

Please spend **up to 3 hours** on the assignment.

We care more about a reliable core flow, sensible state ownership, and readable code than about polishing every optional detail.

## Required changes

### 1. Schedule a new shift

Add a **Schedule worker** action that opens a form.

The form must allow the coordinator to choose:

- Worker
- Site
- Date
- Start time
- End time

Requirements:

- All fields are required.
- End time must be later than start time.
- Prevent duplicate submissions while a request is in progress.
- Preserve the user's entered values if the request fails.
- Use the existing API to create the shift.

The API may reject a shift because it overlaps another shift for the same worker. Show a clear, useful error instead of losing the form state.

### 2. Edit an existing shift

Add an Edit action for each existing shift.

- Reuse the same form experience where practical.
- The form should open with the current shift values.
- Saving should use the existing update API.
- Validation and overlap handling should behave consistently with creation.

### 3. Keep the list consistent

After a successful create or edit:

- Close the form.
- The visible schedule should reflect the successful mutation without requiring a browser refresh.
- The active site filter must still be respected.
- Avoid unnecessarily reloading unrelated UI.

You may choose between local updates and refetching. Be prepared to explain the tradeoff.

### 4. Tests

Add meaningful automated tests for the behavior you consider most important.

You do not need exhaustive coverage. Prioritize validation, mutation behavior, and important user flows.

## Constraints

- Use the existing React + TypeScript stack.
- Continue using CSS Modules.
- Do not replace the mocked API.
- Avoid adding dependencies unless clearly justified.
- Do not perform unrelated refactors.
- Existing behavior should continue working.

## What we will discuss afterward

Be prepared to explain:

- How you explored the codebase before changing it.
- Why form state lives where you placed it.
- How create and edit share behavior without becoming over-abstracted.
- How you handled client validation versus server conflict validation.
- How the list remains consistent after a mutation.
- What you tested and why.
- What you intentionally did not build within the timebox.

## Optional improvements

Only attempt these after the required flow is complete:

- Warn before closing a form with unsaved changes.
- Improve keyboard/focus management for the modal.
- Persist the site filter in the URL.
- Add a lightweight success notification.
