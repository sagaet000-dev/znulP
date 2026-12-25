# Plunz Labs 3D Mascot — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Ownership Isolation**: A `MascotProfile` at `/mascotProfiles/{userId}` belongs exclusively to the verified Firebase Auth user whose `uid == userId`. No user can read, list, create, update, or delete another user's profile, messages, or learned memories.
2. **Master Gate Relational Integrity**: No `MascotMessage` or `MascotMemory` can be created or accessed unless its parent `/mascotProfiles/{userId}` document exists and has `ownerId == request.auth.uid`.
3. **Immutable Audit Fields**: `ownerId` and `createdAt` can never be changed after document creation. `createdAt` and `updatedAt` must always equal `request.time`.
4. **Volumetric & Schema Strictness**: Every string field enforces exact `minLength` / `maxLength` bounds matching `firebase-blueprint.json`. Unknown "shadow" fields are strictly rejected via `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.
5. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
6. **Zero Blanket List Access**: Collection-level `mascotProfiles` does not permit `list`. Subcollection `list` rules explicitly assert `resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Profile Create**: Anonymous client attempts to create `/mascotProfiles/uid123`. → `PERMISSION_DENIED`.
2. **Identity Spoofing on Create**: Authenticated user `uidA` creates `/mascotProfiles/uidA` with `ownerId: "uidB"`. → `PERMISSION_DENIED`.
3. **Cross-Tenant Read**: Authenticated user `uidA` attempts `get` on `/mascotProfiles/uidB`. → `PERMISSION_DENIED`.
4. **Shadow Field Injection ("Ghost Field")**: User `uidA` creates profile with extra field `isAdmin: true`. → `PERMISSION_DENIED`.
5. **Unverified Email Spoof**: User with `email_verified: false` attempts to write to `/mascotProfiles/uidA`. → `PERMISSION_DENIED`.
6. **Client Timestamp Tampering**: User sends backdated `createdAt` instead of `serverTimestamp()` (`request.time`). → `PERMISSION_DENIED`.
7. **Immutable Field Mutation**: User attempts to update `ownerId` or `createdAt` on an existing `MascotProfile`. → `PERMISSION_DENIED`.
8. **Value Poisoning on Update**: User updates `mood` to `"hacked_mood"` or `bondLevel` to `99999` (outside 1..99). → `PERMISSION_DENIED`.
9. **Oversized String Resource Exhaustion**: User creates a `MascotMessage` with a 5,000-character `text` string (> 600 max). → `PERMISSION_DENIED`.
10. **ID Poisoning**: User attempts to create `/mascotProfiles/uidA/messages/bad$id..//long` failing `isValidId()`. → `PERMISSION_DENIED`.
11. **Orphaned Subcollection Write**: User attempts to create `/mascotProfiles/uidA/messages/m1` before parent `/mascotProfiles/uidA` exists. → `PERMISSION_DENIED`.
12. **Blanket Collection Scraping**: User attempts `list` on `/mascotProfiles` or `list` on `/mascotProfiles/uidB/messages`. → `PERMISSION_DENIED`.
