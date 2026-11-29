import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createShift, listWorkers } from './api/scheduleApi';
import { App } from './App';
import { seedShifts, workers } from './data/schedule';
import { useShifts } from './hooks/useShifts';

vi.mock('./api/scheduleApi', () => ({
  createShift: vi.fn(),
  listWorkers: vi.fn(),
}));

vi.mock('./hooks/useShifts', () => ({
  useShifts: vi.fn(),
}));

afterEach(cleanup);

describe('App create shift flow', () => {
  const reload = vi.fn();

  beforeEach(() => {
    reload.mockReset();
    vi.mocked(createShift).mockReset();
    vi.mocked(createShift).mockResolvedValue(seedShifts[0]);
    vi.mocked(listWorkers).mockReset();
    vi.mocked(listWorkers).mockResolvedValue(workers);
    vi.mocked(useShifts).mockReturnValue({
      shifts: seedShifts,
      loading: false,
      error: null,
      reload,
    });
  });

  it('opens the form and refreshes the schedule after a successful creation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Schedule worker' }));
    const dialog = screen.getByRole('dialog', { name: 'Schedule worker' });

    await within(dialog).findByRole('option', { name: 'Dana Levi — Electrician' });
    await user.selectOptions(within(dialog).getByLabelText('Worker'), 'w-1');
    await user.selectOptions(within(dialog).getByLabelText('Site'), 'harbor');
    await user.type(within(dialog).getByLabelText('Date'), '2026-12-08');
    await user.type(within(dialog).getByLabelText('Start time'), '08:00');
    await user.type(within(dialog).getByLabelText('End time'), '16:00');
    await user.click(within(dialog).getByRole('button', { name: 'Schedule worker' }));

    expect(createShift).toHaveBeenCalledWith({
      workerId: 'w-1',
      siteId: 'harbor',
      date: '2026-12-08',
      startTime: '08:00',
      endTime: '16:00',
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
