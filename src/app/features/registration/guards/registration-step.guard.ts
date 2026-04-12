import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RegistrationStore } from '../store/registration.store';

/**
 * Prevents navigating to a step directly without completing prior steps.
 * Usage: canActivate: [registrationStepGuard(1)]  — requires step 1 done
 */
export function registrationStepGuard(requiredStep: number): CanActivateFn {
  return () => {
    const store = inject(RegistrationStore);
    const router = inject(Router);

    if (store.completedStep() >= requiredStep) {
      return true;
    }

    return router.createUrlTree(['/register/personal-info']);
  };
}
