# QR.Zadtoo.com Firestore Security Specification

## 1. Data Invariants
1. **Private User Isolation**: `/users/{userId}` contains email PII and is strictly readable and writable only when `request.auth.uid == userId` and `request.auth.token.email_verified == true` for mutations.
2. **Card Ownership & Immutability**: A `BusinessCard` at `/cards/{cardId}` cannot be created with an `ownerId` different from `request.auth.uid`. `ownerId` and `createdAt` are immutable after creation.
3. **Atomic Slug Synchronization**: Creating a `BusinessCard` requires an atomic matching `/slugs/{slug}` document referencing that exact `cardId` (`existsAfter` + `getAfter`), and `slugs/{slug}` cannot be updated in place (only created or deleted by its owner) to prevent handle hijacking.
4. **Master Gate on Links**: Every write or owner-read on `/cards/{cardId}/links/{linkId}` verifies ownership via `get(/databases/$(database)/documents/cards/$(cardId)).data.ownerId == request.auth.uid`.
5. **Strict Public Analytics Increment**: Unauthenticated or non-owner visitors may only read published cards (`isPublished == true`) and active links (`isActive == true`), and may only increment `viewsCount` or `totalClicks` (on cards) or `clicksCount` (on active links) by strictly `+1` without touching any other key.
6. **Strict Schema & No Ghost Fields**: Every `create` verifies `keys().hasAll(...)` and `keys().hasOnly(...)` matching `firebase-blueprint.json`; every `update` wraps with `isValid[Entity](incoming())` and enforces `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Card Create**: Authenticated user `userB` attempts to create `/cards/card_1` with `ownerId: "userA"`. -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Card Create**: Owner creates `/cards/card_1` including extra ghost field `isVerified: true`. -> `PERMISSION_DENIED`.
3. **Unverified Email Card Create**: User with `email_verified: false` attempts to create `/cards/card_1`. -> `PERMISSION_DENIED`.
4. **Owner Mutating Views Count Directly**: Owner tries to inflate `viewsCount: 999999` in an owner profile update. -> `PERMISSION_DENIED`.
5. **Visitor Tampering with Card Content**: Visitor tries to change `fullName` alongside `viewsCount: existing + 1`. -> `PERMISSION_DENIED`.
6. **Visitor Decrementing or Multi-Incrementing Views**: Visitor sends `viewsCount: existing + 50` or `viewsCount: 0`. -> `PERMISSION_DENIED`.
7. **Orphaned Card Without Slug Mapping**: Owner creates `/cards/card_1` without creating `/slugs/{slug}` in the same batch. -> `PERMISSION_DENIED`.
8. **Slug Hijacking via Update**: User `userB` attempts to update `/slugs/nabil` to point to `card_b`. -> `PERMISSION_DENIED`.
9. **Oversized Avatar / Bio Payload (DoW)**: Owner sends a `bio` of 5,000 chars (> 400 maxLength) or `avatarUrl` > 120,000 chars. -> `PERMISSION_DENIED`.
10. **Path ID Poisoning**: Request targets `/cards/invalid$id!with*badchars` or >128 char ID. -> `PERMISSION_DENIED`.
11. **PII Blanket Read on `/users`**: Signed-in `userB` attempts `get` or `list` on `/users/userA`. -> `PERMISSION_DENIED`.
12. **Link Injection onto Another User's Card**: `userB` attempts to create `/cards/card_userA/links/link_1` even if `ownerId` is set to `userB`. -> `PERMISSION_DENIED`.

## 3. Card Reports (`/reports/{reportId}`) Invariants & Adversarial Payloads
1. **Strict Admin-Only Read/Update/Delete**: Neither anonymous visitors nor the reported card's owner can `get`, `list`, `update`, or `delete` any report in `/reports/{reportId}` (prevents PII leak of `reporterContact` and retaliation).
2. **Valid Published Target Required**: Creating a report requires `cardId` referencing an existing published card whose `slug` matches `cardSlug`.
3. **Immutable Report Origin & Forced Open Status**: On `create`, `status` must be `'open'`, `adminNote` and `updatedAt` are forbidden, and `createdAt == request.time`. On `update`, only `status`, `adminNote`, and `updatedAt` may change (by `isAdmin()` only).
4. **Adversarial Payloads**:
   - Report non-existent or unpublished card -> `PERMISSION_DENIED`.
   - Report create with `status: "action_taken"` or injected `adminNote` -> `PERMISSION_DENIED`.
   - Card owner attempts `list` on `/reports` -> `PERMISSION_DENIED`.
   - Oversized `details` (> 500 chars) or `reporterContact` (> 120 chars) -> `PERMISSION_DENIED`.
   - Non-admin attempts `update` or `delete` on `/reports/{reportId}` -> `PERMISSION_DENIED`.
