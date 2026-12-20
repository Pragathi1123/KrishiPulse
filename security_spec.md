# KrishiPulse Firestore Security Specification (Phase 0)

## Data Invariants
1. **Strict Farmer Isolation (PII Protection)**: A farmer's profile (`/users/{userId}`), including mobile number, email, village, and land area, can only be read or written by that authenticated owner (`request.auth.uid == userId`) or a verified admin document in `/admins/{uid}`.
2. **Subcollection Ownership**: Every document under `/users/{userId}/plantedCrops`, `/users/{userId}/cropPlans`, and `/users/{userId}/calendarTasks` must match the parent `{userId}` path and store immutable `ownerId == request.auth.uid`.
3. **No Privilege Escalation**: Users cannot create, modify, or delete documents in `/admins/{adminUid}`, nor add `role` / `isAdmin` shadow keys to their own profile.
4. **Verified Writes & Strict Schemas**: Every create/update requires `request.auth != null`, `request.auth.token.email_verified == true`, valid document ID regex (`^[a-zA-Z0-9_\-]+$`, max 128 chars), strict key allowlists (`hasAll` + `hasOnly`), bounded string lengths, and server-side timestamps (`request.time`).
5. **Terminal State Protection**: Once a `PlantedCrop` reaches `status == 'Sold'`, non-admin users cannot rewrite its sale record.
6. **Feedback Privacy**: Feedback reports can be created with `status == 'Open'` by verified authenticated users for themselves (`ownerId == request.auth.uid`); list/read/update is restricted to the creator or admin.

## Dirty Dozen Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/farmer_a`.
2. Authenticated `farmer_b` reading `/users/farmer_a` (PII leak attempt).
3. `farmer_a` creating `/users/farmer_a` with shadow field `isAdmin: true`.
4. `farmer_a` creating `/users/farmer_a` with `ownerId: "farmer_b"` (identity spoofing).
5. `farmer_a` creating `/users/farmer_a` with `email_verified: false`.
6. `farmer_a` creating `/users/farmer_a/plantedCrops/bad..id!` (invalid path variable).
7. `farmer_a` creating a planted crop with a 2,000-char `growthStageNote` (resource poisoning).
8. `farmer_a` updating a planted crop with `ownerId` changed to `"farmer_b"` (immutable field tamper).
9. `farmer_a` updating a planted crop whose `status` is already `"Sold"` (terminal state unlock).
10. `farmer_a` creating feedback with `status: "Reviewed"` (state shortcutting).
11. `farmer_a` writing `/admins/farmer_a` (privilege escalation).
12. `farmer_b` querying `/feedback` without restricting `where('ownerId', '==', 'farmer_b')`.
