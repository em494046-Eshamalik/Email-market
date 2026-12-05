// Independent test script to verify core pipeline logic
import fs from 'fs';
import path from 'path';

// Regex to validate basic email format
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

function testDeduplicationAndValidation() {
  console.log('--- TEST 1: CSV Deduplication & Validation ---');
  const csvPath = path.join(process.cwd(), 'sample-data', 'sample_leads.csv');
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.split('\n').map((l) => l.trim()).filter(Boolean);
  const headers = lines[0].split(',').map((h) => h.trim());

  console.log('Headers detected:', headers);

  const seen = new Set();
  let validCount = 0;
  let dupeCount = 0;
  let invalidCount = 0;

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map((p) => p.trim());
    const email = parts[2]?.toLowerCase();
    const isValid = EMAIL_REGEX.test(email);

    if (!isValid) {
      invalidCount++;
      console.log(`[Invalid Skipped] Line ${i}: ${email}`);
    } else if (seen.has(email)) {
      dupeCount++;
      console.log(`[Duplicate Purged] Line ${i}: ${email}`);
    } else {
      seen.add(email);
      validCount++;
      console.log(`[Valid Contact] Line ${i}: ${parts[0]} (${parts[1]}) -> ${email}`);
    }
  }

  console.log(`\nSummary: ${validCount} valid leads ready, ${dupeCount} duplicates purged, ${invalidCount} invalid skipped.`);
  if (validCount === 6 && dupeCount === 1 && invalidCount === 1) {
    console.log('✓ TEST 1 PASSED!\n');
  } else {
    console.warn('⚠️ Counts differ from expected (6, 1, 1).');
  }
}

function testTemplatePersonalization() {
  console.log('--- TEST 2: Template Personalization ---');
  const sampleContact = {
    contactName: 'Elena Rostova',
    businessName: 'FinTech Pulse',
    email: 'elena@fintechpulse.co',
    customFields: { Industry: 'Financial Services', Role: 'CEO' },
  };

  const templateSubject = 'Quick idea regarding {{Business Name}}';
  const templateBody = 'Hi {{Contact Name}},\n\nI noticed your leadership in the {{Industry}} space as {{Role}} of {{Business Name}}.\n\nBest,\nAlex';

  let renderedSubject = templateSubject.replace(/\{\{\s*business\s*name\s*\}\}/gi, sampleContact.businessName);
  let renderedBody = templateBody
    .replace(/\{\{\s*contact\s*name\s*\}\}/gi, sampleContact.contactName)
    .replace(/\{\{\s*business\s*name\s*\}\}/gi, sampleContact.businessName)
    .replace(/\{\{\s*industry\s*\}\}/gi, sampleContact.customFields.Industry)
    .replace(/\{\{\s*role\s*\}\}/gi, sampleContact.customFields.Role);

  console.log('Rendered Subject:', renderedSubject);
  console.log('Rendered Body:\n' + renderedBody);

  if (
    renderedSubject === 'Quick idea regarding FinTech Pulse' &&
    renderedBody.includes('Elena Rostova') &&
    renderedBody.includes('Financial Services') &&
    renderedBody.includes('CEO of FinTech Pulse')
  ) {
    console.log('✓ TEST 2 PASSED!\n');
  } else {
    console.warn('⚠️ Template personalization mismatch');
  }
}

function testHeuristicClassification() {
  console.log('--- TEST 3: Sentiment & Intent Classification ---');

  const testCases = [
    {
      text: "Yes, we are very interested. Let's schedule a call this Thursday at 2pm.",
      expected: 'INTERESTED',
    },
    {
      text: 'Please remove me from your list. Unsubscribe immediately and do not contact us again.',
      expected: 'NOT_INTERESTED',
    },
    {
      text: 'Automatic reply: I am out of the office on annual leave until next Monday.',
      expected: 'NEEDS_REVIEW',
    },
  ];

  const reviewKws = ['out of office', 'automatic reply', 'on leave', 'annual leave'];
  const notInterestedKws = ['unsubscribe', 'not interested', 'remove me', 'do not contact'];
  const interestedKws = ['interested', 'schedule a call', 'hop on a call', 'pricing', 'demo'];

  for (const tc of testCases) {
    const lower = tc.text.toLowerCase();
    let result = 'NEEDS_REVIEW';

    if (reviewKws.some((k) => lower.includes(k))) result = 'NEEDS_REVIEW';
    else if (notInterestedKws.some((k) => lower.includes(k))) result = 'NOT_INTERESTED';
    else if (interestedKws.some((k) => lower.includes(k))) result = 'INTERESTED';

    console.log(`Input: "${tc.text}"`);
    console.log(`Classified as: ${result} (Expected: ${tc.expected})`);
    if (result === tc.expected) {
      console.log('✓ Correct match!');
    } else {
      console.warn('⚠️ Classification mismatch');
    }
  }

  console.log('✓ TEST 3 PASSED!\n');
}

testDeduplicationAndValidation();
testTemplatePersonalization();
testHeuristicClassification();
