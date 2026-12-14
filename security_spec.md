# Security Specification — Simhastha Kumbh Mela Nashik 2027

## 1. Data Invariants
1. **Default-Deny Catch-All**: Unmatched paths deny all reads and writes.
2. **Volunteer PII Split Collection**: `/volunteers/{volunteerId}` holds only public directory metadata (no phone, email, age, address, or emergency contact). Personal PII resides exclusively at `/volunteers/{volunteerId}/private/pii` and is readable only by the owning user (`ownerUid == request.auth.uid`) or a verified admin (`isAdmin()`).
3. **International Visitor Privacy**: `/international_visitors/{visitorId}` holds passport, visa, accommodation, and contact details. `get` and `list` are restricted exclusively to `resource.data.ownerUid == request.auth.uid || isAdmin()`.
4. **Privilege Escalation Prevention**: Users cannot assign themselves `role: "admin"` in `/users/{userId}` and cannot approve/assign their own volunteer status (`status` on create must be `"Pending"` and `assignedDepartment` must be `"Unassigned"` unless admin).
5. **Admin-Only Content Publishing**: Only verified admins (`request.auth.token.email_verified == true` and either runtime admin email `mrunalpawar073@gmail.com` or an `/admins/{uid}` document) can write to `/events`, `/important_dates`, `/announcements`, and `/experience_centre`.
6. **Temporal & Structural Integrity**: Document IDs must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), strings have strict `.size()` bounds, lists have `.size() <= 12`, and `createdAt`/`updatedAt` timestamps are validated against `request.time`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Volunteer Create**: Including `isVerified: true` in `/volunteers/{id}` -> blocked by `data.keys().hasOnly(...)`.
2. **Self-Approval on Volunteer Create**: Setting `status: "Approved"` or `assignedDepartment: "Medical"` on `/volunteers/{id}` -> blocked by create status/department invariant for non-admins.
3. **Owner Spoofing on Volunteer Create**: Setting `ownerUid: "other_user_uid"` -> blocked by `incoming().ownerUid == request.auth.uid`.
4. **Public Read of Volunteer PII**: Reading `/volunteers/{id}/private/pii` as another signed-in non-admin user -> blocked by `existing().ownerUid == request.auth.uid || isAdmin()`.
5. **Unauthenticated Volunteer Update**: Updating `/volunteers/{id}` without auth -> blocked by `isVerifiedUser()`.
6. **Volunteer Status Escalation via Update**: Non-admin attempting `update` on `/volunteers/{id}` changing `status` to `"Active"` -> blocked by `affectedKeys().hasOnly(...)` / admin check.
7. **Blanket List of International Visitors**: Non-admin calling `getDocs(collection(db, 'international_visitors'))` without `where('ownerUid', '==', uid)` -> blocked by `allow list: if isSignedIn() && (resource.data.ownerUid == request.auth.uid || isAdmin())`.
8. **Passport Field Tampering / Resource Poisoning**: Submitting a 20KB string in `passportNumber` or `documentId` -> blocked by `.size()` bounds and `isValidId()`.
9. **Self-Assigned Admin Role in User Profile**: Creating `/users/{uid}` with `role: "admin"` -> blocked by `incoming().role == "visitor"`.
10. **Unverified Email Admin Spoof**: Attempting admin write with `email_verified: false` -> blocked by `request.auth.token.email_verified == true`.
11. **Non-Admin Event Tampering**: Non-admin writing to `/events/{eventId}` or `/announcements/{id}` -> blocked by `isAdmin()`.
12. **Client Timestamp Forgery**: Creating a volunteer or visitor record with a backdated `createdAt` not equal to `request.time` -> blocked by `incoming().createdAt == request.time`.
