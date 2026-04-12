import { FormControl } from '@angular/forms';
import { otpFormatValidator } from '../../../../src/app/shared/validators/otp-format.validator';

describe('otpFormatValidator', () => {
  const validate = (value: string, length = 6) =>
    otpFormatValidator(length)(new FormControl(value));

  it('should return null for empty value', () => {
    expect(validate('')).toBeNull();
  });

  it('should accept exactly 6 digits', () => {
    expect(validate('123456')).toBeNull();
    expect(validate('000000')).toBeNull();
    expect(validate('999999')).toBeNull();
  });

  it('should reject fewer than 6 digits', () => {
    expect(validate('12345')).toBeTruthy();
    expect(validate('1')).toBeTruthy();
  });

  it('should reject more than 6 digits', () => {
    expect(validate('1234567')).toBeTruthy();
  });

  it('should reject non-digit characters', () => {
    expect(validate('12345a')).toBeTruthy();
    expect(validate('12 456')).toBeTruthy();
    expect(validate('12-456')).toBeTruthy();
  });

  it('should respect custom length parameter', () => {
    expect(otpFormatValidator(4)(new FormControl('1234'))).toBeNull();
    expect(otpFormatValidator(4)(new FormControl('12345'))).toBeTruthy();
    expect(otpFormatValidator(8)(new FormControl('12345678'))).toBeNull();
  });

  it('should return otpFormat error key', () => {
    const result = validate('abc');
    expect(result?.['otpFormat']).toBeDefined();
  });
});
