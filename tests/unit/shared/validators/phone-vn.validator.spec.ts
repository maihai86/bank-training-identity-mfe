import { FormControl } from '@angular/forms';
import { phoneVnValidator } from '../../../../src/app/shared/validators/phone-vn.validator';

describe('phoneVnValidator', () => {
  const validate = (value: string) =>
    phoneVnValidator()(new FormControl(value));

  it('should return null for empty value (handled by required)', () => {
    expect(validate('')).toBeNull();
    expect(validate(null as unknown as string)).toBeNull();
  });

  it('should accept valid Viettel numbers (09x)', () => {
    expect(validate('0912345678')).toBeNull();
    expect(validate('0987654321')).toBeNull();
    expect(validate('0911111111')).toBeNull();
  });

  it('should accept valid Mobifone numbers (07x, 08x)', () => {
    expect(validate('0712345678')).toBeNull();
    expect(validate('0812345678')).toBeNull();
  });

  it('should accept valid Vinaphone numbers (03x)', () => {
    expect(validate('0312345678')).toBeNull();
    expect(validate('0398765432')).toBeNull();
  });

  it('should accept numbers with spaces and dashes', () => {
    expect(validate('091 234 5678')).toBeNull();
    expect(validate('091-234-5678')).toBeNull();
  });

  it('should reject numbers not starting with 0', () => {
    expect(validate('1912345678')).toBeTruthy();
    expect(validate('9912345678')).toBeTruthy();
  });

  it('should reject numbers with invalid prefix (e.g., 01x old format)', () => {
    expect(validate('0112345678')).toBeTruthy();
    expect(validate('0212345678')).toBeTruthy();
    expect(validate('0412345678')).toBeTruthy();
    expect(validate('0612345678')).toBeTruthy();
  });

  it('should reject numbers shorter than 10 digits', () => {
    expect(validate('091234567')).toBeTruthy();
  });

  it('should return phoneVn error key', () => {
    const result = validate('123');
    expect(result?.['phoneVn']).toBeDefined();
  });
});
