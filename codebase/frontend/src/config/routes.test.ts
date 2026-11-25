import { describe, expect, it } from 'vitest';

import {
  DEFAULT_SIGNED_IN_PATH,
  decideAuthRedirect,
  isProtectedPath,
  isSignedOutOnlyPath,
  safeNextPath,
} from '@/config/routes';

describe('isProtectedPath', () => {
  it.each(['/home', '/home/', '/learn/stress', '/professional', '/settings/privacy'])(
    'protects %s',
    (path) => {
      expect(isProtectedPath(path)).toBe(true);
    },
  );

  it.each(['/', '/login', '/register', '/auth/callback', '/homepage', '/about'])(
    'leaves %s public',
    (path) => {
      expect(isProtectedPath(path)).toBe(false);
    },
  );
});

describe('isSignedOutOnlyPath', () => {
  it('matches the auth pages with or without a trailing slash', () => {
    expect(isSignedOutOnlyPath('/login')).toBe(true);
    expect(isSignedOutOnlyPath('/register/')).toBe(true);
    expect(isSignedOutOnlyPath('/forgot-password')).toBe(true);
  });

  it('keeps reset-password and the callback reachable', () => {
    expect(isSignedOutOnlyPath('/reset-password')).toBe(false);
    expect(isSignedOutOnlyPath('/auth/callback')).toBe(false);
  });
});

describe('safeNextPath', () => {
  it('keeps same-site paths', () => {
    expect(safeNextPath('/learn?topic=sleep')).toBe('/learn?topic=sleep');
  });

  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    'home',
    '',
    undefined,
    null,
    42,
  ])('falls back to the default for %s', (next) => {
    expect(safeNextPath(next)).toBe(DEFAULT_SIGNED_IN_PATH);
  });
});

describe('decideAuthRedirect', () => {
  it('sends signed-out users on protected paths to login with next', () => {
    const target = decideAuthRedirect({
      signedIn: false,
      pathname: '/learn/stress',
      search: '?step=2',
      nextParam: null,
    });

    expect(target).toBe(`/login?next=${encodeURIComponent('/learn/stress?step=2')}`);
  });

  it('lets signed-out users through to public pages', () => {
    expect(
      decideAuthRedirect({ signedIn: false, pathname: '/login', search: '', nextParam: null }),
    ).toBeNull();
    expect(
      decideAuthRedirect({ signedIn: false, pathname: '/', search: '', nextParam: null }),
    ).toBeNull();
  });

  it('sends signed-in users away from login to a safe next', () => {
    expect(
      decideAuthRedirect({ signedIn: true, pathname: '/login', search: '', nextParam: '/journey' }),
    ).toBe('/journey');
  });

  it('ignores an unsafe next for signed-in users', () => {
    expect(
      decideAuthRedirect({
        signedIn: true,
        pathname: '/register',
        search: '',
        nextParam: '//evil.example',
      }),
    ).toBe(DEFAULT_SIGNED_IN_PATH);
  });

  it('uses the default when no next is given', () => {
    expect(
      decideAuthRedirect({ signedIn: true, pathname: '/login', search: '', nextParam: null }),
    ).toBe(DEFAULT_SIGNED_IN_PATH);
  });

  it('lets signed-in users through to protected and reset pages', () => {
    expect(
      decideAuthRedirect({ signedIn: true, pathname: '/home', search: '', nextParam: null }),
    ).toBeNull();
    expect(
      decideAuthRedirect({
        signedIn: true,
        pathname: '/reset-password',
        search: '',
        nextParam: null,
      }),
    ).toBeNull();
  });
});
