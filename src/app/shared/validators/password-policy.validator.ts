import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;  // 0=empty, 1=weak, 2=fair, 3=good, 4=strong
  label: string;
  color: string;
}

export function passwordPolicyValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    if (!value) return null;

    const errors: string[] = [];

    if (value.length < 8) {
      errors.push('Tối thiểu 8 ký tự');
    }
    if (!/[A-Z]/.test(value)) {
      errors.push('Ít nhất 1 chữ hoa');
    }
    if (!/[a-z]/.test(value)) {
      errors.push('Ít nhất 1 chữ thường');
    }
    if (!/[0-9]/.test(value)) {
      errors.push('Ít nhất 1 chữ số');
    }
    if (!/[^A-Za-z0-9]/.test(value)) {
      errors.push('Ít nhất 1 ký tự đặc biệt');
    }

    return errors.length > 0 ? { passwordPolicy: { errors } } : null;
  };
}

export function calculatePasswordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: '', color: '' };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;

  const levels: PasswordStrength[] = [
    { score: 0, label: '', color: '' },
    { score: 1, label: 'Yếu', color: '#DE350B' },
    { score: 2, label: 'Trung bình', color: '#FF8B00' },
    { score: 3, label: 'Tốt', color: '#00875A' },
    { score: 4, label: 'Rất mạnh!', color: '#006644' },
  ];

  return levels[score as 0 | 1 | 2 | 3 | 4];
}
