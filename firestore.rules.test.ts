/**
 * Security Rule Verification Blueprint (Phase 0 TDD)
 * Maps each of the 12 adversarial payloads from security_spec.md to its expected
 * PERMISSION_DENIED gate in firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Profile Create',
    operation: 'create',
    path: '/mascotProfiles/userA',
    auth: null,
    payload: { ownerId: 'userA', nickname: 'Ada' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() gate',
  },
  {
    id: 2,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: '/mascotProfiles/userA',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userB', nickname: 'Spoof' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidMascotProfile() ownerId == request.auth.uid',
  },
  {
    id: 3,
    name: 'Cross-Tenant Read',
    operation: 'get',
    path: '/mascotProfiles/userB',
    auth: { uid: 'userA', emailVerified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isOwner(userId)',
  },
  {
    id: 4,
    name: 'Shadow Field Injection',
    operation: 'create',
    path: '/mascotProfiles/userA',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userA', nickname: 'Ada', isAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'data.keys().hasOnly([...])',
  },
  {
    id: 5,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/mascotProfiles/userA',
    auth: { uid: 'userA', emailVerified: false },
    payload: { ownerId: 'userA', nickname: 'Ada' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'request.auth.token.email_verified == true',
  },
  {
    id: 6,
    name: 'Client Timestamp Tampering',
    operation: 'create',
    path: '/mascotProfiles/userA',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userA', createdAt: '1999-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time',
  },
  {
    id: 7,
    name: 'Immutable Field Mutation',
    operation: 'update',
    path: '/mascotProfiles/userA',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userB', createdAt: '2026-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().ownerId == existing().ownerId && affectedKeys().hasOnly(...)',
  },
  {
    id: 8,
    name: 'Value Poisoning on Update',
    operation: 'update',
    path: '/mascotProfiles/userA',
    auth: { uid: 'userA', emailVerified: true },
    payload: { mood: 'hacked', bondLevel: 99999 },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidMascotProfile() enum & 1..99 integer bounds',
  },
  {
    id: 9,
    name: 'Oversized Message String',
    operation: 'create',
    path: '/mascotProfiles/userA/messages/msg1',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userA', sender: 'user', text: 'x'.repeat(5000) },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'data.text.size() <= 600',
  },
  {
    id: 10,
    name: 'ID Poisoning',
    operation: 'create',
    path: '/mascotProfiles/userA/messages/bad$id..',
    auth: { uid: 'userA', emailVerified: true },
    payload: { ownerId: 'userA', sender: 'user', text: 'hi' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(messageId)',
  },
  {
    id: 11,
    name: 'Orphaned Subcollection Write',
    operation: 'create',
    path: '/mascotProfiles/userNoProfile/messages/msg1',
    auth: { uid: 'userNoProfile', emailVerified: true },
    payload: { ownerId: 'userNoProfile', sender: 'user', text: 'orphan' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'Master Gate parentOwnsProfile(userId)',
  },
  {
    id: 12,
    name: 'Blanket Collection Scraping',
    operation: 'list',
    path: '/mascotProfiles/userB/messages',
    auth: { uid: 'userA', emailVerified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isOwner(userId) && resource.data.ownerId == request.auth.uid',
  },
];
