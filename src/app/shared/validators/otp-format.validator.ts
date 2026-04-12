import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function otpFormatValidator(length = 6): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    if (!value) return null;

    const isValid = new RegExp(`^[0-9]{${length}}$`).test(value);
    return isValid
      ? null
      : { otpFormat: { expected: length, actual: value.length } };
  };
}
