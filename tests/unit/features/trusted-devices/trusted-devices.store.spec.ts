import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TrustedDevicesStore } from '../../../../src/app/features/trusted-devices/store/trusted-devices.store';
import { TrustedDevice } from '../../../../src/app/features/trusted-devices/services/devices.api.service';
import { environment } from '../../../../src/environments/environment';

const MOCK_DEVICES: TrustedDevice[] = [
  {
    id: 'dev-1',
    name: 'Chrome on Windows',
    browserInfo: 'Chrome on Windows 10',
    ipAddress: '192.168.1.1',
    lastUsedAt: '2026-04-06T10:00:00Z',
    isCurrent: true,
  },
  {
    id: 'dev-2',
    name: 'Safari on iPhone',
    browserInfo: 'Safari on iOS 17',
    ipAddress: '10.0.0.5',
    lastUsedAt: '2026-04-05T08:30:00Z',
    isCurrent: false,
  },
];

describe('TrustedDevicesStore', () => {
  let store: InstanceType<typeof TrustedDevicesStore>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TrustedDevicesStore,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    store = TestBed.inject(TrustedDevicesStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should start with empty devices list', () => {
    expect(store.devices()).toEqual([]);
    expect(store.isLoading()).toBe(false);
    expect(store.errorMessage()).toBeNull();
    expect(store.pendingRevokeId()).toBeNull();
  });

  it('should load devices from API', fakeAsync(() => {
    store.loadDevices(undefined);

    expect(store.isLoading()).toBe(true);

    http.expectOne(`${environment.apiBaseUrl}/devices`).flush(MOCK_DEVICES);
    tick();

    expect(store.devices()).toEqual(MOCK_DEVICES);
    expect(store.isLoading()).toBe(false);
  }));

  it('should set errorMessage when loadDevices fails', fakeAsync(() => {
    store.loadDevices(undefined);

    http.expectOne(`${environment.apiBaseUrl}/devices`).flush(
      { message: 'Forbidden' },
      { status: 403, statusText: 'Forbidden' }
    );
    tick();

    expect(store.devices()).toEqual([]);
    expect(store.isLoading()).toBe(false);
    expect(store.errorMessage()).toBeTruthy();
  }));

  it('should set pendingRevokeId on confirmRevoke', () => {
    store.confirmRevoke('dev-2');
    expect(store.pendingRevokeId()).toBe('dev-2');
  });

  it('should clear pendingRevokeId on cancelRevoke', () => {
    store.confirmRevoke('dev-2');
    store.cancelRevoke();
    expect(store.pendingRevokeId()).toBeNull();
  });

  it('should remove device from list after revokeDevice succeeds', fakeAsync(() => {
    // Pre-load devices into state
    store.loadDevices(undefined);
    http.expectOne(`${environment.apiBaseUrl}/devices`).flush(MOCK_DEVICES);
    tick();

    store.revokeDevice({ deviceId: 'dev-2' });

    http.expectOne(`${environment.apiBaseUrl}/devices/dev-2`).flush(null);
    tick();

    expect(store.devices().length).toBe(1);
    expect(store.devices()[0].id).toBe('dev-1');
    expect(store.pendingRevokeId()).toBeNull();
  }));

  it('should keep only current device after revokeAll succeeds', fakeAsync(() => {
    store.loadDevices(undefined);
    http.expectOne(`${environment.apiBaseUrl}/devices`).flush(MOCK_DEVICES);
    tick();

    store.revokeAll(undefined);

    http.expectOne(`${environment.apiBaseUrl}/devices`).flush(null);
    tick();

    expect(store.devices().length).toBe(1);
    expect(store.devices()[0].isCurrent).toBe(true);
  }));

  it('should set errorMessage when revokeDevice fails', fakeAsync(() => {
    store.loadDevices(undefined);
    http.expectOne(`${environment.apiBaseUrl}/devices`).flush(MOCK_DEVICES);
    tick();

    store.revokeDevice({ deviceId: 'dev-2' });
    http.expectOne(`${environment.apiBaseUrl}/devices/dev-2`).flush(
      { message: 'Error' },
      { status: 500, statusText: 'Internal Server Error' }
    );
    tick();

    expect(store.devices().length).toBe(2); // unchanged
    expect(store.errorMessage()).toBeTruthy();
  }));
});
