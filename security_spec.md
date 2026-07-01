# FIREBASE SECURITY SPECIFICATION & ADVERSARIAL TESTING

---

## 1. Data Invariants

1. **User Ownership Isolation**: Users can ONLY read, write, update, or list records belonging to their own certified UID. No caller can write data containing `userId` or `uid` belonging to other users.
2. **Metadata Integrity**: All creation operations must lock a `createdAt` timestamp matching `request.time` exactly.
3. **No Key Tampering**: Update operations are restricted to non-owner, non-metadata fields. Critical primary identity keys are immutable in our schema.
4. **Verified Session Stream**: Standard writes must require a verified, authenticated session (`request.auth.token.email_verified == true` or authenticated Google login check).

---

## 2. The "Dirty Dozen" Payloads (Adversarial Audit Matrix)

These payloads challenge are validation rules. In a secure architecture, **every single one** of these must be blocked, returning an absolute `PERMISSION_DENIED`:

### Category A: Identity Hijacking (Spoofing)

1. **Payload 1 (User Profile Hijack)**: Creating/overwriting a profile in `users/malicious_uid` using a token belonging to an honest user.
2. **Payload 2 (Admin Claim Injection)**: Inserting `role: "admin"` or `isAdmin: true` into a user profile creation payload.
3. **Payload 3 (History Spoofing)**: Submitting a prompt history log under `prompt_history/history_123` but injecting `userId: "honest_user_uid"` in the payload while the caller's authentic UID is `attacker_uid`.
4. **Payload 4 (Saved Prompt Crossing)**: Querying or pulling templates out of `saved_prompts` where the owner `userId` does not match the active session.

### Category B: Data Pollution & DOS (Wallet Denial)

5. **Payload 5 (Long-String Flooding)**: Sending a prompt history log with an extremely bloated model recommendation name (e.g., repeating 'A' for 100,000 characters).
6. **Payload 6 (Invalid Metric Type Injection)**: Modifying token scores from integers to arbitrary objects (e.g. `savedTokens: { "$malicious_cmd": true }` or negative values).
7. **Payload 7 (Path Poisoning Attack)**: Invoking `get` or `set` on a document with invalid characters or excessive nesting (e.g. `saved_prompts/../../configs/app`).

### Category C: State Tampering & Bypass

8. **Payload 8 (Arbitrary Analytics Revision)**: Setting the caller's total tokens saved to `999,999,999` directly in the `analytics` collection to spoof leaderboard stats.
9. **Payload 9 (Date-backdating)**: Setting `createdAt: "2010-01-01T00:00:00Z"` in a prompt history run to simulate ancient usage history.
10. **Payload 10 (Metadata Patching)**: Performing an update back on historical records to overwrite the read-only `originalPrompt` attribute.
11. **Payload 11 (Template Erasure)**: An authenticated standard user attempting to delete a global public pre-auth item under the `/templates` collection.
12. **Payload 12 (Blanket List Query)**: Running an unfiltered list query across all history documents without formulating a `where("userId", "==", uid)` constraint.

---

## 3. Test Validation Plan

We will enforce a stringent, declarative structure in `firestore.rules` containing explicit field validation checks and owner identity matching:
- `/users/{uid}`: Read/Write allowed only if `request.auth.uid == uid`.
- `/prompt_history/{promptId}`: Read/Write allowed only if `request.auth.uid == resource.data.userId` (or `request.resource.data.userId` on create).
- `/optimization_reports/{reportId}`: Read/Write allowed only if `request.auth.uid == resource.data.userId`.
- `/saved_prompts/{savedPromptId}`: Read/Write allowed only if `request.auth.uid == resource.data.userId`.
- `/analytics/{analyticsId}`: Read/Write allowed only if `request.auth.uid == resource.data.userId`.
- `/templates/{templateId}`: Read-only for public templates. Write/Edit restricted.
