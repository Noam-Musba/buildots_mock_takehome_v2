import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createShift,
  listWorkers,
  ShiftConflictError,
  updateShift,
} from './api/scheduleApi';
import { App } from './App';
import { seedShifts, workers } from './data/schedule';
import { useShifts } from './hooks/useShifts';

vi.mock('./api/scheduleApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./api/scheduleApi')>();

  return {
    ...actual,
    createShift: vi.fn(),
    listWorkers: vi.fn(),
    updateShift: vi.fn(),
  };
});

vi.mock('./hooks/useShifts', () => ({
  useShifts: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('App shift flows', () => {
  const reload = vi.fn();
  const applyShift = vi.fn();

  beforeEach(() => {
    reload.mockReset();
    applyShift.mockReset();
    vi.mocked(createShift).mockReset();
    vi.mocked(createShift).mockResolvedValue(seedShifts[0]);
    vi.mocked(listWorkers).mockReset();
    vi.mocked(listWorkers).mockResolvedValue(workers);
    vi.mocked(updateShift).mockReset();
    vi.mocked(updateShift).mockResolvedValue(seedShifts[0]);
    vi.mocked(useShifts).mockReturnValue({
      shifts: seedShifts,
      loading: false,
      error: null,
      reload,
      applyShift,
    });
  });

  it('closes the form and applies a successfully created shift locally', async () => {
    const user = userEvent.setup();
    const createdShift = {
      ...seedShifts[0],
      id: 'SH-2300',
      siteId: 'harbor' as const,
      siteName: 'Harbor Complex',
      startDate: '2026-12-08',
      startTime: '08:00',
      endDate: '2026-12-08',
      endTime: '16:00',
    };
    vi.mocked(createShift).mockResolvedValue(createdShift);
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Schedule worker' }));
    const dialog = screen.getByRole('dialog', { name: 'Schedule worker' });

    await within(dialog).findByRole('option', { name: 'Dana Levi — Electrician' });
    await user.selectOptions(within(dialog).getByLabelText('Worker'), 'w-1');
    await user.selectOptions(within(dialog).getByLabelText('Site'), 'harbor');
    await user.type(within(dialog).getByLabelText('Start date'), '2026-12-08');
    await user.type(within(dialog).getByLabelText('Start time'), '08:00');
    await user.type(within(dialog).getByLabelText('End time'), '16:00');
    await user.click(within(dialog).getByRole('button', { name: 'Schedule worker' }));

    expect(createShift).toHaveBeenCalledWith({
      workerId: 'w-1',
      siteId: 'harbor',
      startDate: '2026-12-08',
      startTime: '08:00',
      endDate: '2026-12-08',
      endTime: '16:00',
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(applyShift).toHaveBeenCalledWith(createdShift);
    expect(reload).not.toHaveBeenCalled();
  });

  it('closes the form and applies a successfully edited shift locally', async () => {
    const user = userEvent.setup();
    const updatedShift = { ...seedShifts[0], endTime: '16:00' };
    vi.mocked(updateShift).mockResolvedValue(updatedShift);
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Edit shift' });

    expect(within(dialog).getByLabelText('Worker')).toHaveValue('Dana Levi — Electrician');
    expect(within(dialog).getByLabelText('Worker')).toHaveAttribute('readonly');
    expect(within(dialog).getByLabelText('Site')).toHaveValue('north-tower');
    expect(within(dialog).getByLabelText('Start date')).toHaveValue('2026-11-30');
    expect(within(dialog).getByLabelText('Start time')).toHaveValue('07:00');
    expect(within(dialog).getByLabelText('End date')).toHaveValue('2026-11-30');
    expect(within(dialog).getByLabelText('End time')).toHaveValue('15:00');

    await user.clear(within(dialog).getByLabelText('End time'));
    await user.type(within(dialog).getByLabelText('End time'), '16:00');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(updateShift).toHaveBeenCalledWith('SH-2201', {
      workerId: 'w-1',
      siteId: 'north-tower',
      startDate: '2026-11-30',
      startTime: '07:00',
      endDate: '2026-11-30',
      endTime: '16:00',
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(listWorkers).not.toHaveBeenCalled();
    expect(applyShift).toHaveBeenCalledWith(updatedShift);
    expect(reload).not.toHaveBeenCalled();
  });

  it('keeps the edit form open with its values when the API reports a conflict', async () => {
    const user = userEvent.setup();
    vi.mocked(updateShift).mockRejectedValue(
      new ShiftConflictError(
        'Dana Levi is already scheduled from 2026-11-30 at 12:00 to 2026-11-30 at 16:00.',
      ),
    );
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Edit shift' });
    await user.clear(within(dialog).getByLabelText('End time'));
    await user.type(within(dialog).getByLabelText('End time'), '16:30');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    const alert = await within(dialog).findByRole('alert');
    expect(alert).toHaveTextContent('Worker has an overlapping shift');
    expect(alert).toHaveTextContent(
      'Dana Levi is already scheduled from 2026-11-30 at 12:00 to 2026-11-30 at 16:00.',
    );
    expect(within(dialog).getByLabelText('End time')).toHaveValue('16:30');
    expect(screen.getByRole('dialog', { name: 'Edit shift' })).toBeInTheDocument();
    expect(applyShift).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });

  it('warns before discarding unsaved changes and keeps the form values when declined', async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Schedule worker' }));
    const dialog = screen.getByRole('dialog', { name: 'Schedule worker' });
    await within(dialog).findByRole('option', { name: 'Dana Levi — Electrician' });
    await user.selectOptions(within(dialog).getByLabelText('Worker'), 'w-1');

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(confirm).toHaveBeenCalledWith(
      'You have unsaved changes. Discard them?',
    );
    expect(screen.getByRole('dialog', { name: 'Schedule worker' })).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Worker')).toHaveValue('w-1');

    confirm.mockReturnValue(true);
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('dialog', { name: 'Schedule worker' })).not.toBeInTheDocument();
  });

  it('closes an unchanged edit form without showing a warning', async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, 'confirm');
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Edit shift' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(confirm).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog', { name: 'Edit shift' })).not.toBeInTheDocument();
  });
});
