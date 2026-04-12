import { MaskPhonePipe } from '../../../../src/app/shared/pipes/mask-phone.pipe';

describe('MaskPhonePipe', () => {
  let pipe: MaskPhonePipe;

  beforeEach(() => {
    pipe = new MaskPhonePipe();
  });

  it('should return empty string for null input', () => {
    expect(pipe.transform(null)).toBe('');
  });

  it('should return empty string for undefined input', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('should return empty string for empty string', () => {
    expect(pipe.transform('')).toBe('');
  });

  it('should mask a 10-digit phone number', () => {
    expect(pipe.transform('0912345678')).toBe('0912 *** 678');
  });

  it('should mask a phone number with spaces', () => {
    expect(pipe.transform('091 234 5678')).toBe('0912 *** 678');
  });

  it('should mask a phone number with dashes', () => {
    expect(pipe.transform('091-234-5678')).toBe('0912 *** 678');
  });

  it('should show first 4 digits and last 3 digits', () => {
    const result = pipe.transform('0987654321');
    expect(result.startsWith('0987')).toBe(true);
    expect(result.endsWith('321')).toBe(true);
    expect(result).toContain('***');
  });

  it('should return original value if fewer than 9 digits', () => {
    const shortPhone = '012345';
    expect(pipe.transform(shortPhone)).toBe(shortPhone);
  });
});
