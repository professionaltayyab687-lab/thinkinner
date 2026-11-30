/** @vitest-environment jsdom */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import common from '@/i18n/messages/en/common.json';
import tools from '@/i18n/messages/en/tools.json';
import urgentHelp from '@/i18n/messages/en/urgentHelp.json';
import type { WritingExercise as WritingExerciseData } from '@/features/self-help/lib/entries';

const api = vi.hoisted(() => ({ apiFetch: vi.fn() }));

vi.mock('@/lib/api', () => ({ apiFetch: api.apiFetch }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const { WritingExercise } = await import('@/features/self-help/components/writing-exercise');

const reflection: WritingExerciseData = {
  id: 'b0000000-0000-4000-8000-000000000003',
  slug: 'end-of-day-reflection',
  type: 'reflection',
  title: 'End-of-day reflection',
  summary: '',
  durationMinutes: 5,
  isDemo: true,
  publishedAt: null,
  steps: [{ prompt: 'What took up most of your energy today?' }, { prompt: 'What went well?' }],
};

function renderExercise(savePrivateEntries: boolean | undefined, onFinish = vi.fn()) {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider locale="en" messages={{ common, tools, urgentHelp }}>
        <WritingExercise exercise={reflection} savePrivateEntries={savePrivateEntries} onFinish={onFinish} />
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );
  return { onFinish };
}

function answerAndFinishSteps() {
  fireEvent.change(screen.getByLabelText('Your answer (optional)'), { target: { value: 'Exams' } });
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
}

beforeEach(() => {
  vi.resetAllMocks();
});

afterEach(() => {
  cleanup();
});

describe('WritingExercise step navigation', () => {
  it('shows one prompt per screen with Back disabled on the first', () => {
    renderExercise(true);

    expect(screen.getByRole('heading', { name: reflection.steps[0]?.prompt })).toBeTruthy();
    expect(screen.getByText('Step 1 of 2')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Back' }).hasAttribute('disabled')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'What went well?' })).toBeTruthy();
    expect(screen.getByText('Step 2 of 2')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('Step 1 of 2')).toBeTruthy();
  });

  it('keeps answers when moving back and forward', () => {
    renderExercise(true);
    fireEvent.change(screen.getByLabelText('Your answer (optional)'), { target: { value: 'Exams' } });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect((screen.getByLabelText('Your answer (optional)') as HTMLTextAreaElement).value).toBe('Exams');
  });
});

describe('WritingExercise saving rule', () => {
  it('offers no saving and sends nothing when private notes are off', () => {
    const { onFinish } = renderExercise(false);
    expect(screen.getByText(tools.writing.notSavedNote)).toBeTruthy();

    answerAndFinishSteps();

    expect(screen.queryByRole('button', { name: 'Save to private notes' })).toBeNull();
    expect(screen.getByText(tools.writing.offTitle)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(api.apiFetch).not.toHaveBeenCalled();
  });

  it('treats a setting that is still loading as off', () => {
    renderExercise(undefined);
    answerAndFinishSteps();
    expect(screen.queryByRole('button', { name: 'Save to private notes' })).toBeNull();
    expect(api.apiFetch).not.toHaveBeenCalled();
  });

  it('saves the answers only when the user presses Save with private notes on', async () => {
    api.apiFetch.mockResolvedValue({});
    renderExercise(true);
    answerAndFinishSteps();
    expect(api.apiFetch).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Save to private notes' }));

    await waitFor(() => expect(api.apiFetch).toHaveBeenCalled());
    expect(api.apiFetch).toHaveBeenCalledWith(
      '/me/private-entries',
      expect.objectContaining({
        method: 'POST',
        body: {
          kind: 'reflection',
          exerciseId: reflection.id,
          content: {
            answers: [
              { prompt: 'What took up most of your energy today?', answer: 'Exams' },
              { prompt: 'What went well?', answer: '' },
            ],
          },
        },
      }),
    );
  });
});
