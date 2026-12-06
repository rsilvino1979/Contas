# Security Specification for Couple Finance (Planejador de Contas)

This document outlines the security invariants, unauthorized attempt payloads, and the test structure for securing the collections defined in `firebase-blueprint.json`.

## 1. Data Invariants

- **Ownership Isolation**: Every `transaction`, `category`, and `goal` record must belong to a logged-in user through a non-empty `userId` matching their `request.auth.uid`.
- **Verified Access only**: Standard read/write access is strictly restricted to authenticated users with custom token verified state (`request.auth.token.email_verified == true`).
- **No Global Reads**: Blanket list operations without `where('userId', '==', auth.uid)` are securely blocked.
- **Immutability of Key Identifiers**: Key structural fields like `userId`, `id`, and creation timestamps cannot be changed once created.
- **Size Protection**: Strings must be strictly bounded (e.g. descriptions under 256 characters) to guard from Wallet Denial attacks.

## 2. The "Dirty Dozen" Payloads (Unauthorized Scenarios)

The following payloads violate integrity parameters and must return `PERMISSION_DENIED`:

1. **Identity Spoofing - External userId write (Category)**: Trying to write a category scoped with another user's `userId`.
2. **Anonymous Writes (Transaction)**: Unauthenticated or unverified write to `/transactions/tx123`.
3. **Malicious ID injection in Path**: Setting a document ID with junk/poison symbols like `../../malicious` to pollute paths.
4. **State Bypass - Invalid Status Types (Transaction)**: Using an unapproved value for status field like "Concluido" instead of "Realizado" or "Planejado".
5. **DDoS String Bombing - Description Size Exceeded**: High-payload descriptions larger than 256 characters to bloat storage.
6. **Immutable Field Altering - userId mutation**: An authenticated user trying to overwrite the `userId` field of an existing resource to transfer ownership.
7. **Negative or Overflow Value (Category)**: Category limit set to high numbers like `-50` or `1e12` to damage calculations.
8. **Malicious Code Inject - Color (Category)**: Attempting to inject html/script code in Tailwind color parameter.
9. **Type Hijacking - amount (Transaction)**: Submitting `amount` as a string or nested object.
10. **Orphaned Writes (Goal)**: Creating a goal without a valid, defined schema or missing required fields like `title`.
11. **Negative Accumulation (Goal)**: Attempting to set goal target to low or negative values.
12. **Future Mutation Gate (Past locking)**: Changing values of a fully completed and reconciled historical transaction when locked.

## 3. Recommended Rules Verification Suite (`firestore.rules.test.ts`)

Standard firebase rules testing configurations are verified using the official emulator suite to validate all twelve constraints.
