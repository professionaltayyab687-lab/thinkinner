// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ReviewPanel } from '@/features/professionals/components/review-panel';
import type { AdminProfessional, VerificationStatus } from '@/features/professionals/types';

const mocks = vi.hoisted(() => ({ mutate: vi.fn(), reset: vi.fn() }));

vi.mock('@/config/env', () => ({
  env: {
    apiUrl: 'http://api.test/api/v1',
    supabaseUrl: 'http://supabase.test',
    supabasePublishableKey: 'test-key',
  },
}));

vi.mock('@/features/professionals/api/professionals', () => ({
  useReviewProfessional: () => ({
    mutate: mocks.mutate,
    reset: mocks.reset,
    isPending: false,
    isSuccess: false,
    error: null,
  }),
}));

function renderPanel(verificationStatus: VerificationStatus) {
  const professional: AdminProfessional = {
    id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
    email: 'pro@example.com',
    displayName: 'Example Pro',
    title: null,
    professionalType: 'counsellor',
    specialties: [],
    languages: [],
    gender: 'unspecified',
    sessionFormats: [],
    feePkr: null,
    sessionMinutes: 50,
    city: null,
    isDemo: false,
    bio: null,
    approach: null,
    cancellationPolicy: null,
    verificationStatus,
    verifiedAt: null,
    verifiedBy: null,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  };
  render(<ReviewPanel professional={professional} />);
}

const button = (name: string) => screen.queryByRole('button', { name });

beforeEach(() => {
  vi.resetAllMocks();
});

afterEach(() => {
  cleanup();
});

describe('ReviewPanel', () => {
  it.each<[VerificationStatus, string[]]>([
    ['invited', []],
    ['pending', ['Verify', 'Reject']],
    ['verified', ['Suspend']],
    ['rejected', []],
    ['suspended', ['Verify']],
  ])('offers the right actions for a %s profile', (status, expected) => {
    renderPanel(status);

    for (const name of ['Verify', 'Reject', 'Suspend']) {
      expect(button(name) !== null).toBe(expected.includes(name));
    }
  });

  it('asks for confirmation before sending the decision with its notes', () => {
    renderPanel('pending');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Checked' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verify' }));

    expect(mocks.mutate).not.toHaveBeenCalled();
    const dialog = screen.getByRole('dialog');
    const confirm = [...dialog.querySelectorAll('button')].find((b) => b.textContent === 'Verify');
    expect(confirm).toBeDefined();
    if (confirm) fireEvent.click(confirm);

    expect(mocks.mutate).toHaveBeenCalledWith(
      { action: 'verify', notes: 'Checked' },
      expect.anything(),
    );
  });
});
