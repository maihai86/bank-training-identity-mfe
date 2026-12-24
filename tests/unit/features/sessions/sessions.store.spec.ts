import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SessionsStore } from '../../../../src/app/features/active-sessions/store/sessions.store';
import { ActiveSession } from '../../../../src/app/features/active-sessions/services/sessions.api.service';
import { environment } from '../../../../src/environments/environment';

const MOCK_SESSIONS: ActiveSession[] = [
  {
    id: 'sess-1',
    deviceName: 'Chrome on Windows',
    browserInfo: 'Chrome 120',
    startedAt: '2026-04-07T08:00:00Z',
    ipAddress: '192.168.1.1',
    location: 'Ho Chi Minh City, VN',
    lastActivityAt: '2026-04-07T09:00:00Z',
    isCurrent: true,
  },
  {
    id: 'sess-2',
    deviceName: 'Safari on iPhone',
    browserInfo: 'Safari 17',
    startedAt: '2026-04-06T17:00:00Z',
    ipAddress: '10.0.0.5',
    location: 'Hanoi, VN',
    lastActivityAt: '2026-04-06T18:00:00Z',
    isCurrent: false,
  },
];

describe('SessionsStore', () => {
  let store: InstanceType<typeof SessionsStore>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SessionsStore,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    store = TestBed.inject(SessionsStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should start with empty sessions list', () => {
    expect(store.sessions()).toEqual([]);
    expect(store.isLoading()).toBe(false);
    expect(store.errorMessage()).toBeNull();
    expect(store.pendingRevokeId()).toBeNull();
  });

  it('should load sessions from API', fakeAsync(() => {
    store.loadSessions(undefined);

    expect(store.isLoading()).toBe(true);

    http.expectOne(`${environment.apiBaseUrl}/sessions`).flush(MOCK_SESSIONS);
    tick();

    expect(store.sessions()).toEqual(MOCK_SESSIONS);
    expect(store.isLoading()).toBe(false);
  }));

  it('should set errorMessage when loadSessions fails', fakeAsync(() => {
    store.loadSessions(undefined);

    http.expectOne(`${environment.apiBaseUrl}/sessions`).flush(
      { message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' }
    );
    tick();

    expect(store.sessions()).toEqual([]);
    expect(store.errorMessage()).toBeTruthy();
  }));

  it('should set pendingRevokeId on confirmRevoke', () => {
    store.confirmRevoke('sess-2');
    expect(store.pendingRevokeId()).toBe('sess-2');
  });

  it('should clear pendingRevokeId on cancelRevoke', () => {
    store.confirmRevoke('sess-2');
    store.cancelRevoke();
    expect(store.pendingRevokeId()).toBeNull();
  });

  it('should remove session from list after revokeSession succeeds', fakeAsync(() => {
    store.loadSessions(undefined);
    http.expectOne(`${environment.apiBaseUrl}/sessions`).flush(MOCK_SESSIONS);
    tick();

    store.revokeSession({ sessionId: 'sess-2' });

    http.expectOne(`${environment.apiBaseUrl}/sessions/sess-2`).flush(null);
    tick();

    expect(store.sessions().length).toBe(1);
    expect(store.sessions()[0].id).toBe('sess-1');
    expect(store.pendingRevokeId()).toBeNull();
  }));

  it('should keep only current session after revokeAll succeeds', fakeAsync(() => {
    store.loadSessions(undefined);
    http.expectOne(`${environment.apiBaseUrl}/sessions`).flush(MOCK_SESSIONS);
    tick();

    store.revokeAll(undefined);

    http.expectOne(`${environment.apiBaseUrl}/sessions`).flush(null);
    tick();

    expect(store.sessions().length).toBe(1);
    expect(store.sessions()[0].isCurrent).toBe(true);
  }));

  it('should set errorMessage when revokeSession fails', fakeAsync(() => {
    store.loadSessions(undefined);
    http.expectOne(`${environment.apiBaseUrl}/sessions`).flush(MOCK_SESSIONS);
    tick();

    store.revokeSession({ sessionId: 'sess-2' });
    http.expectOne(`${environment.apiBaseUrl}/sessions/sess-2`).flush(
      { message: 'Error' },
      { status: 500, statusText: 'Internal Server Error' }
    );
    tick();

    expect(store.sessions().length).toBe(2); // unchanged
    expect(store.errorMessage()).toBeTruthy();
  }));
});
