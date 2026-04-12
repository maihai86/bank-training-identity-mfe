import { Routes } from '@angular/router';

export const TRUSTED_DEVICES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/device-list/device-list.component').then(
        (m) => m.DeviceListComponent
      ),
  },
];
