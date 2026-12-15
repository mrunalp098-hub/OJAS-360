import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesContent = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

test('firestore.rules enforces global safety net and rules_version 2', () => {
  assert.match(rulesContent, /rules_version = '2';/);
  assert.match(
    rulesContent,
    /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/,
  );
});

test('Every collection in firebase-blueprint.json has a corresponding match block', () => {
  const expectedMatches = [
    'match /users/{userId}',
    'match /volunteers/{volunteerId}',
    'match /private/{docId}',
    'match /international_visitors/{visitorId}',
    'match /events/{eventId}',
    'match /important_dates/{dateId}',
    'match /announcements/{announcementId}',
    'match /experience_centre/{centreId}',
    'match /assistance_requests/{requestId}',
    'match /digital_passes/{passId}',
  ];
  for (const m of expectedMatches) {
    assert.ok(
      rulesContent.includes(m),
      `Missing match block in firestore.rules: ${m}`,
    );
  }
  assert.equal(Object.keys(blueprint.firestore).length, 10);
});

test('Volunteer PII subcollection and International Visitors prohibit public reads', () => {
  const piiSection = rulesContent.slice(rulesContent.indexOf('match /private/{docId}'));
  assert.match(piiSection, /allow list: if false;/);
  assert.match(piiSection, /existing\(\)\.ownerUid == request\.auth\.uid \|\| isAdmin\(\)/);

  const intlSection = rulesContent.slice(
    rulesContent.indexOf('match /international_visitors/{visitorId}'),
  );
  assert.match(
    intlSection,
    /allow list: if isSignedIn\(\) && \(resource\.data\.ownerUid == request\.auth\.uid \|\| isAdmin\(\)\);/,
  );
});

test('Admin checks enforce verified email and Dirty Dozen invariants', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesContent, /isValidId\(volunteerId\)/);
  assert.match(rulesContent, /existsAfter\(/);
});
