import { resolveCanonicalDistrict } from './districts.js';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * Collapses repeated internal spaces and trims leading/trailing whitespace.
 */
export function normalizeText(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Removes all spaces from mobile number input before validation and storage.
 */
export function normalizeMobileNumber(value) {
  return String(value ?? '').replace(/\s+/g, '').trim();
}

/**
 * Checks whether a normalized mobile number is a valid 10-digit Indian mobile number.
 */
export function isValidIndianMobile(mobileNumber) {
  return INDIAN_MOBILE_REGEX.test(mobileNumber);
}

/**
 * Validates and normalizes all registration fields on both client and server.
 * Returns error codes so UI layers can render localized messages in Tamil or English.
 */
export function validateRegistrationInput(input = {}) {
  const full_name = normalizeText(input.full_name ?? input.fullName);
  const mobile_number = normalizeMobileNumber(input.mobile_number ?? input.mobileNumber);
  const rawDistrict = normalizeText(input.district);
  const canonicalDistrict = resolveCanonicalDistrict(rawDistrict);
  const district = canonicalDistrict || rawDistrict;

  const errors = {};

  if (!full_name) {
    errors.full_name = 'required';
  } else if (full_name.length < 2) {
    errors.full_name = 'minLength';
  } else if (full_name.length > 120) {
    errors.full_name = 'maxLength';
  }

  if (!mobile_number) {
    errors.mobile_number = 'required';
  } else if (!isValidIndianMobile(mobile_number)) {
    errors.mobile_number = 'invalidMobile';
  }

  if (!rawDistrict) {
    errors.district = 'required';
  } else if (!canonicalDistrict) {
    errors.district = 'invalidDistrict';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      full_name,
      mobile_number,
      district,
    },
  };
}
