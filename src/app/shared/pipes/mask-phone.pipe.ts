import { Pipe, PipeTransform } from '@angular/core';

/**
 * Masks a Vietnamese phone number for display.
 * Example: 0912345678 → 0912 *** 678
 */
@Pipe({
  name: 'maskPhone',
  standalone: true,
})
export class MaskPhonePipe implements PipeTransform {
  transform(phone: string | null | undefined): string {
    if (!phone) return '';

    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 9) return phone;

    const prefix = cleaned.slice(0, 4);
    const suffix = cleaned.slice(-3);
    return `${prefix} *** ${suffix}`;
  }
}
