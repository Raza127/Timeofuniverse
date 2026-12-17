# Security Specification — Time of Universe Daily Cosmic Blog

## 1. Data Invariants
1. **Admin-Only Publishing & Mutation**: Only verified admin accounts (`iraza568@gmail.com` with `email_verified == true` or an explicit document in `/admins/{uid}`) may create, update, or delete `/blogPosts/{postId}` documents.
2. **Draft Isolation**: Posts with `status == 'draft'` MUST NEVER be readable (`get` or `list`) by unauthenticated or non-admin visitors. Public readers may only `get` or `list` posts where `status == 'published'`.
3. **Strict Schema & Key Whitelisting**: Every `/blogPosts/{postId}` write must contain strictly the 13 declared fields with exact types, size bounds (`title` 3..160, `excerpt` 10..400, `content` 20..20000, `coverImage` <= 500, `authorName` 1..80), regex validation (`slug`, `publishDate`), and enum validation (`category`, `status`).
4. **Temporal & Ownership Integrity**: `authorId` must equal `request.auth.uid` on create and remain immutable on update; `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on both create and update.
5. **No PII Exposure**: Public `/blogPosts` documents never store `email`, `phone`, or private tokens.
6. **Locked `/admins/{userId}`**: Client writes to `/admins` are unconditionally denied (`allow write: if false`).

## 2. Adversarial Test Matrix ("Dirty Dozen" Payloads)
1. **Unauthenticated Create**: Anonymous caller tries to create `/blogPosts/test-post` -> `PERMISSION_DENIED`.
2. **Non-Admin Verified User Create**: Authenticated non-admin user tries to create a blog post -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Caller with `email == 'iraza568@gmail.com'` and `email_verified == false` -> `PERMISSION_DENIED`.
4. **Draft Leak via `get`**: Unauthenticated visitor calls `getDoc('/blogPosts/secret-draft')` where `status == 'draft'` -> `PERMISSION_DENIED`.
5. **Draft Leak via Unfiltered `list`**: Visitor queries `/blogPosts` without `where('status', '==', 'published')` when a draft exists -> `PERMISSION_DENIED`.
6. **Shadow / Ghost Field Injection**: Admin sends `{ ..., isFeaturedOverride: true }` on create or update -> `PERMISSION_DENIED`.
7. **Oversized Content DoS / Denial of Wallet**: Payload with `content` > 20,000 chars or `postId` > 128 chars -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Path `postId` containing invalid characters (`../../admins/foo` or spaces) -> `PERMISSION_DENIED`.
9. **Spoofed `authorId`**: Admin attempts to set `authorId` to another UID on create or change `authorId` on update -> `PERMISSION_DENIED`.
10. **Forged Timestamp**: Payload sets `createdAt` or `updatedAt` to a past/future client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
11. **Invalid Category or Status Enum**: Payload sets `status: 'archived'` or `category: 'Random'` -> `PERMISSION_DENIED`.
12. **Client Self-Promotion to `/admins/{uid}`**: Caller attempts `setDoc('/admins/' + uid, { role: 'admin' })` -> `PERMISSION_DENIED`.
