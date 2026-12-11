import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TAMIL_NADU_DISTRICTS,
  filterDistrictSuggestions,
  resolveCanonicalDistrict,
} from '../src/utils/districts.js';
import {
  isValidIndianMobile,
  normalizeMobileNumber,
  normalizeText,
  validateRegistrationInput,
} from '../src/utils/validation.js';
import {
  formatDateForDisplay,
  formatTimeForDisplay,
  toLocalDateKey,
} from '../src/utils/formatters.js';
import { createRegistrationHandler } from '../api/register.js';

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    ended: false,
    setHeader(key, value) {
      this.headers[key] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      this.ended = true;
      return this;
    },
    end(payload) {
      if (payload !== undefined) this.body = payload;
      this.ended = true;
      return this;
    },
  };
  return res;
}

test('includes all 38 districts of Tamil Nadu', () => {
  assert.equal(TAMIL_NADU_DISTRICTS.length, 38);
});

test('filterDistrictSuggestions suggests districts by first letter in English and Tamil', () => {
  const tMatches = filterDistrictSuggestions('T');
  assert.ok(tMatches.length >= 11);
  assert.ok(tMatches.some((d) => d.value === 'Thanjavur'));
  assert.ok(tMatches.some((d) => d.value === 'Tiruchirappalli'));

  const tamilMatches = filterDistrictSuggestions('த');
  assert.ok(tamilMatches.some((d) => d.value === 'Thanjavur'));
  assert.ok(tamilMatches.some((d) => d.value === 'Dharmapuri'));

  const aliasMatch = filterDistrictSuggestions('Trichy');
  assert.equal(aliasMatch[0]?.value, 'Tiruchirappalli');
});

test('resolveCanonicalDistrict resolves English, Tamil, and aliases', () => {
  assert.equal(resolveCanonicalDistrict('thanjavur'), 'Thanjavur');
  assert.equal(resolveCanonicalDistrict('தஞ்சாவூர்'), 'Thanjavur');
  assert.equal(resolveCanonicalDistrict('Trichy'), 'Tiruchirappalli');
  assert.equal(resolveCanonicalDistrict('UnknownCity'), null);
});

test('normalizeText trims and collapses spaces', () => {
  assert.equal(normalizeText('   Karthik   Raja  '), 'Karthik Raja');
});

test('normalizeMobileNumber removes internal and outer spaces', () => {
  assert.equal(normalizeMobileNumber(' 98765 43210 '), '9876543210');
});

test('isValidIndianMobile validates 10-digit Indian mobile numbers', () => {
  assert.equal(isValidIndianMobile('9876543210'), true);
  assert.equal(isValidIndianMobile('6000000000'), true);
  assert.equal(isValidIndianMobile('5876543210'), false);
  assert.equal(isValidIndianMobile('987654321'), false);
  assert.equal(isValidIndianMobile('98765432101'), false);
  assert.equal(isValidIndianMobile('+919876543210'), false);
});

test('validateRegistrationInput normalizes valid payload without place and flags invalid fields', () => {
  const valid = validateRegistrationInput({
    full_name: '  Murugan   S ',
    mobile_number: '98765 43210',
    district: ' thanjavur ',
  });

  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.data, {
    full_name: 'Murugan S',
    mobile_number: '9876543210',
    district: 'Thanjavur',
  });

  const invalid = validateRegistrationInput({
    full_name: '',
    mobile_number: '12345',
    district: 'NotADistrict',
  });
  assert.equal(invalid.isValid, false);
  assert.deepEqual(invalid.errors, {
    full_name: 'required',
    mobile_number: 'invalidMobile',
    district: 'invalidDistrict',
  });
});

test('API handler rejects non-POST methods', async () => {
  const handler = createRegistrationHandler(() => null);
  const res = createMockRes();
  await handler({ method: 'GET' }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.body.code, 'METHOD_NOT_ALLOWED');
});

test('API handler prevents duplicate mobile registration from pre-check', async () => {
  const mockSupabase = {
    from() {
      return {
        select() {
          return {
            eq() {
              return {
                async maybeSingle() {
                  return { data: { id: 'existing-uuid' }, error: null };
                },
              };
            },
          };
        },
      };
    },
  };

  const handler = createRegistrationHandler(() => mockSupabase);
  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        full_name: 'Selvam',
        mobile_number: '98765 43210',
        district: 'Madurai',
      },
    },
    res
  );

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.code, 'DUPLICATE_MOBILE');
});

test('API handler handles concurrent 23505 unique constraint violation safely', async () => {
  const mockSupabase = {
    from() {
      return {
        select() {
          return {
            eq() {
              return {
                async maybeSingle() {
                  return { data: null, error: null };
                },
              };
            },
          };
        },
        insert() {
          return {
            select() {
              return {
                async single() {
                  return {
                    data: null,
                    error: { code: '23505', message: 'duplicate key value violates unique constraint' },
                  };
                },
              };
            },
          };
        },
      };
    },
  };

  const handler = createRegistrationHandler(() => mockSupabase);
  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        full_name: 'Arun',
        mobile_number: '9876543210',
        district: 'Erode',
      },
    },
    res
  );

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.code, 'DUPLICATE_MOBILE');
});

test('API handler reports TABLE_NOT_FOUND when schema has not been run yet', async () => {
  const mockSupabase = {
    from() {
      return {
        select() {
          return {
            eq() {
              return {
                async maybeSingle() {
                  return {
                    data: null,
                    error: {
                      code: 'PGRST205',
                      message: "Could not find the table 'public.farmer_registrations' in the schema cache",
                    },
                  };
                },
              };
            },
          };
        },
      };
    },
  };

  const handler = createRegistrationHandler(() => mockSupabase);
  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        full_name: 'Selvam',
        mobile_number: '9876543210',
        district: 'Madurai',
      },
    },
    res
  );

  assert.equal(res.statusCode, 500);
  assert.equal(res.body.code, 'TABLE_NOT_FOUND');
});

test('API handler registers new farmer and returns 201', async () => {
  let insertedRow = null;
  const mockSupabase = {
    from() {
      return {
        select() {
          return {
            eq() {
              return {
                async maybeSingle() {
                  return { data: null, error: null };
                },
              };
            },
          };
        },
        insert(rows) {
          insertedRow = rows[0];
          return {
            select() {
              return {
                async single() {
                  return {
                    data: { id: 'uuid-123', created_at: '2026-12-11T10:00:00.000Z' },
                    error: null,
                  };
                },
              };
            },
          };
        },
      };
    },
  };

  const handler = createRegistrationHandler(() => mockSupabase);
  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        full_name: '  Kumaran   K ',
        mobile_number: ' 98765 43210 ',
        district: 'Thanjavur',
      },
    },
    res
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.code, 'REGISTERED');
  assert.deepEqual(insertedRow, {
    full_name: 'Kumaran K',
    mobile_number: '9876543210',
    district: 'Thanjavur',
  });
});

test('date and time formatters produce valid output and local date keys', () => {
  const sampleDate = new Date(2026, 11, 11, 14, 30, 0);
  assert.equal(toLocalDateKey(sampleDate), '2026-12-11');
  assert.equal(toLocalDateKey('invalid-date'), '');
  assert.notEqual(formatDateForDisplay(sampleDate.toISOString(), 'en'), '-');
  assert.notEqual(formatTimeForDisplay(sampleDate.toISOString(), 'ta'), '-');
  assert.equal(formatDateForDisplay(null, 'en'), '-');
});
