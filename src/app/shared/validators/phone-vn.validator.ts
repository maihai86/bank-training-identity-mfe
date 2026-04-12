import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validate số điện thoại Việt Nam (10 chữ số, bắt đầu bằng 0)
const VN_PHONE_PATTERN = /^(0[3|5|7|8|9])+([0-9]{8})\b/;

export function phoneVnValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    if (!value) return null;  // Required is a separate validator

    const cleaned = value.replace(/[\s\-().]/g, '');
    return VN_PHONE_PATTERN.test(cleaned)
      ? null
      : { phoneVn: { value: control.value, message: 'Số điện thoại không hợp lệ (VD: 0912345678)' } };
  };
}
