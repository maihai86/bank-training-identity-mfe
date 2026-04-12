import { FormControl } from '@angular/forms';
import {
  passwordPolicyValidator,
  calculatePasswordStrength,
} from '../../../../src/app/shared/validators/password-policy.validator';

describe('passwordPolicyValidator', () => {
  const validator = passwordPolicyValidator();

  it('should pass for a strong password', () => {
    const control = new FormControl('StrongP@ss1');
    expect(validator(control)).toBeNull();
  });

  it('should fail for a password without uppercase', () => {
    const control = new FormControl('weakpass1!');
    const result = validator(control);
    expect(result).toBeTruthy();
    expect(result?.['passwordPolicy']).toBeTruthy();
  });

  it('should fail for a password without lowercase', () => {
    const control = new FormControl('WEAKPASS1!');
    const result = validator(control);
    expect(result).toBeTruthy();
  });

  it('should fail for a password without a digit', () => {
    const control = new FormControl('WeakPass!!');
    const result = validator(control);
    expect(result).toBeTruthy();
  });

  it('should fail for a password without a special character', () => {
    const control = new FormControl('WeakPass1');
    const result = validator(control);
    expect(result).toBeTruthy();
  });

  it('should fail for a short password (under 8 chars)', () => {
    const control = new FormControl('Sh@rt1');
    const result = validator(control);
    expect(result).toBeTruthy();
  });

  it('should return null for empty value (handled by Validators.required separately)', () => {
    const control = new FormControl('');
    expect(validator(control)).toBeNull();
  });
});

describe('calculatePasswordStrength', () => {
  it('should return score 0 for empty password', () => {
    expect(calculatePasswordStrength('').score).toBe(0);
  });

  it('should return score 1 for a weak password', () => {
    expect(calculatePasswordStrength('password').score).toBe(1);
  });

  it('should return score 4 for a very strong password', () => {
    expect(calculatePasswordStrength('StrongP@ss1!').score).toBe(4);
  });

  it('should return a color for each score level', () => {
    const result = calculatePasswordStrength('StrongP@ss1!');
    expect(result.color).toBeTruthy();
    expect(result.label).toBeTruthy();
  });
});
