# Security Specification - Smartroots Course Finder

## Data Invariants
1. A response must have a valid email and names.
2. All academic and behavioral scores must be between 1 and 5.
3. `createdAt` must be the exact server time of creation.
4. Responses are immutable once created (no updates allowed by the user).
5. Public can create responses, but only the owner (by email or UID if authenticated) or admins can read.

## The Dirty Dozen Payloads (Rejection Tests)

1. **Identity Spoofing**: Attempt to set `email` to an admin email from a regular user request.
2. **Resource Poisoning**: Large string (1MB) in `parentName`.
3. **Resource Poisoning**: Invalid characters in a document ID.
4. **State Shortcutting**: Attempt to set a `recommendation` that contradicts the scores.
5. **Update Gap**: Attempt to modify a response after it has been created.
6. **Type Poisoning**: Sending `mathLevel` as a string "5" instead of number 5.
7. **Boundary Breach**: `mathLevel` set to 6.
8. **Boundary Breach**: `mathLevel` set to 0.
9. **Temporal Integrity**: `createdAt` set to a future date by the client.
10. **Schema shadow**: Adding a `isVerified: true` field to the response.
11. **PII Leak**: Authenticated user 'B' trying to list all responses created by user 'A'.
12. **Orphaned Write**: Creating a response without a `parentName`.

## Test Runner (firestore.rules.test.ts)
```typescript
// Skeleton for verification
// We will verify that create fails if schema is invalid
// We will verify that read fails if not authorized
```
