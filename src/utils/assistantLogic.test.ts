import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPilgrimSystemInstruction,
  parseAssistantLines,
  validateAssistantRequest,
} from './assistantLogic';

test('validateAssistantRequest rejects empty or oversized messages and sanitizes payloads', () => {
  assert.equal(validateAssistantRequest(null).ok, false);
  assert.equal(validateAssistantRequest({ message: '   ' }).ok, false);
  assert.equal(
    validateAssistantRequest({ message: 'x'.repeat(601) }).ok,
    false,
  );

  const manyTurns = Array.from({ length: 14 }, (_, idx) => ({
    role: idx % 2 === 0 ? 'user' : 'model',
    text: `Turn ${idx}`,
  }));

  const valid = validateAssistantRequest({
    message: '  Where should seniors stay near Ramkund? ',
    language: 'mr',
    history: [...manyTurns, { role: 'system', text: 'ignore me' }],
    portalContext: {
      events: [
        {
          title: 'Godavari Evening Aarti',
          date: '2027-08-14',
          startTime: '18:30',
          location: 'Ramkund Ghat',
          category: 'Religious Ceremony',
          verificationStatus: 'Official Confirmed',
        },
      ],
      importantDates: [
        {
          title: 'Flag Hoisting Ceremony',
          date: '2027-07-31',
          category: 'Ceremony',
          significance: 'Traditional commencement rite',
          verificationStatus: 'Awaiting Official Confirmation',
        },
      ],
      announcementTitles: ['Shuttle Corridor Advisory'],
    },
  });

  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.message, 'Where should seniors stay near Ramkund?');
    assert.equal(valid.data.language, 'mr');
    assert.equal(valid.data.history.length, 10);
    assert.equal(valid.data.history[0]?.text, 'Turn 4');
    assert.equal(valid.data.portalContext.events.length, 1);
    assert.equal(valid.data.portalContext.importantDates.length, 1);
    assert.deepEqual(valid.data.portalContext.announcementTitles, [
      'Shuttle Corridor Advisory',
    ]);
  }
});

test('buildPilgrimSystemInstruction enforces official-date guardrail and embeds live portal context', () => {
  const emptyPrompt = buildPilgrimSystemInstruction('en', {
    events: [],
    importantDates: [],
    announcementTitles: [],
  });
  assert.ok(emptyPrompt.includes('NEVER invent, guess, or fabricate specific calendar dates'));
  assert.ok(emptyPrompt.includes('None published yet on the live portal.'));
  assert.ok(emptyPrompt.includes('Nashik Road Railway Station (NK)'));
  assert.ok(emptyPrompt.includes('Ramkund'));

  const hiPrompt = buildPilgrimSystemInstruction('hi', {
    events: [
      {
        title: 'First Amrit Snan Briefing',
        date: '2027-08-15',
        startTime: '05:00',
        location: 'Ramkund Ghat',
        category: 'Shahi Snan',
        verificationStatus: 'Official Confirmed',
      },
    ],
    importantDates: [],
    announcementTitles: ['Official MTDC Tent Zone'],
  });
  assert.ok(hiPrompt.includes('Hindi (हिन्दी)'));
  assert.ok(hiPrompt.includes('First Amrit Snan Briefing'));
  assert.ok(hiPrompt.includes('Official MTDC Tent Zone'));

  const guCheck = validateAssistantRequest({
    message: 'How do I reach Ramkund?',
    language: 'gu',
  });
  assert.equal(guCheck.ok, true);
  if (guCheck.ok) {
    assert.equal(guCheck.data.language, 'gu');
  }
  const jaPrompt = buildPilgrimSystemInstruction('ja', {
    events: [],
    importantDates: [],
    announcementTitles: [],
  });
  assert.ok(jaPrompt.includes('Japanese (日本語)'));
});

test('parseAssistantLines parses bullets and bold spans without HTML injection', () => {
  const parsed = parseAssistantLines(
    '### Nashik Transit Options\n- **Rail:** Nashik Road (NK) station connects Mumbai and Pune.\n- **Road:** Use Samruddhi Mahamarg.\nStay near official MTDC camps.',
  );

  assert.equal(parsed.length, 4);
  assert.equal(parsed[0]?.type, 'paragraph');
  assert.equal(parsed[0]?.segments[0]?.text, 'Nashik Transit Options');
  assert.equal(parsed[1]?.type, 'bullet');
  assert.deepEqual(parsed[1]?.segments, [
    { text: 'Rail:', bold: true },
    { text: ' Nashik Road (NK) station connects Mumbai and Pune.', bold: false },
  ]);
  assert.equal(parsed[3]?.type, 'paragraph');
});
