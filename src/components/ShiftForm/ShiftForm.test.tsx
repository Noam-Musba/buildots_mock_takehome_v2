import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { listWorkers, ShiftConflictError } from '../../api/scheduleApi';
import { workers } from '../../data/schedule';
import { ShiftForm } from './ShiftForm';

vi.mock('../../api/scheduleApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api/scheduleApi')>();

  return {
    ...actual,
    listWorkers: vi.fn(),
  };
});

afterEach(cleanup);

beforeEach(() => {
  vi.mocked(listWorkers).mockReset();
  vi.mocked(listWorkers).mockResolvedValue(workers);
});

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByRole('option', { name: 'Dana Levi — Electrician' });
  await user.selectOptions(screen.getByLabelText('Worker'), 'w-1');
  await user.selectOptions(screen.getByLabelText('Site'), 'harbor');
  await user.type(screen.getByLabelText('Start date'), '2026-12-08');
  await user.type(screen.getByLabelText('Start time'), '08:00');
  await user.type(screen.getByLabelText('End time'), '16:00');
}

describe('ShiftForm', () => {
  it('validates required fields and rejects an end that is not after the start', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ShiftForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    await screen.findByRole('option', { name: 'Dana Levi — Electrician' });

    await user.click(screen.getByRole('button', { name: 'Schedule worker' }));

    expect(screen.getByText('Choose a worker.')).toBeInTheDocument();
    expect(screen.getByText('Choose a site.')).toBeInTheDocument();
    expect(screen.getByText('Choose a start date.')).toBeInTheDocument();
    expect(screen.getByText('Choose a start time.')).toBeInTheDocument();
    expect(screen.getByText('Choose an end date.')).toBeInTheDocument();
    expect(screen.getByText('Choose an end time.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.selectOptions(screen.getByLabelText('Worker'), 'w-1');
    await user.selectOptions(screen.getByLabelText('Site'), 'harbor');
    await user.type(screen.getByLabelText('Start date'), '2026-12-08');
    await user.type(screen.getByLabelText('Start time'), '16:00');
    await user.type(screen.getByLabelText('End time'), '16:00');
    await user.click(screen.getByRole('button', { name: 'Schedule worker' }));

    expect(
      screen.getByText('End date and time must be after the start date and time.'),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('defaults the end date and submits a shift that ends the next day', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<ShiftForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    await screen.findByRole('option', { name: 'Dana Levi — Electrician' });

    await user.selectOptions(screen.getByLabelText('Worker'), 'w-1');
    await user.selectOptions(screen.getByLabelText('Site'), 'harbor');
    await user.type(screen.getByLabelText('Start date'), '2026-12-08');
    expect(screen.getByLabelText('End date')).toHaveValue('2026-12-08');

    await user.clear(screen.getByLabelText('End date'));
    await user.type(screen.getByLabelText('End date'), '2026-12-09');
    await user.type(screen.getByLabelText('Start time'), '22:00');
    await user.type(screen.getByLabelText('End time'), '06:00');

    expect(
      screen.queryByText('End date and time must be after the start date and time.'),
    ).not.toHaveClass(/scheduleGuidanceError/);
    expect(screen.getByLabelText('End time')).toHaveAttribute('aria-invalid', 'false');

    await user.click(screen.getByRole('button', { name: 'Schedule worker' }));

    expect(onSubmit).toHaveBeenCalledWith({
      workerId: 'w-1',
      siteId: 'harbor',
      startDate: '2026-12-08',
      startTime: '22:00',
      endDate: '2026-12-09',
      endTime: '06:00',
    });
  });

  it('prevents duplicate submissions while the request is pending', async () => {
    const user = userEvent.setup();
    let resolveSubmit!: () => void;
    const onSubmit = vi.fn(
      () => new Promise<void>((resolve) => {
        resolveSubmit = resolve;
      }),
    );

    render(<ShiftForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    await fillValidForm(user);

    await user.click(screen.getByRole('button', { name: 'Schedule worker' }));
    const pendingButton = screen.getByRole('button', { name: 'Scheduling...' });

    expect(pendingButton).toBeDisabled();
    await user.click(pendingButton);
    expect(onSubmit).toHaveBeenCalledTimes(1);

    await act(async () => resolveSubmit());
    expect(screen.getByRole('button', { name: 'Schedule worker' })).toBeEnabled();
  });

  it('keeps entered values when the request fails', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error('Temporary network error'));

    render(<ShiftForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Schedule worker' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Temporary network error');
    expect(screen.getByLabelText('Worker')).toHaveValue('w-1');
    expect(screen.getByLabelText('Site')).toHaveValue('harbor');
    expect(screen.getByLabelText('Start date')).toHaveValue('2026-12-08');
    expect(screen.getByLabelText('End date')).toHaveValue('2026-12-08');
    expect(screen.getByLabelText('Start time')).toHaveValue('08:00');
    expect(screen.getByLabelText('End time')).toHaveValue('16:00');
  });

  it('explains a shift conflict and preserves the entered values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(
      new ShiftConflictError('Dana Levi is already scheduled from 07:00 to 15:00.'),
    );

    render(<ShiftForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Schedule worker' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Worker has an overlapping shift');
    expect(alert).toHaveTextContent(
      'Dana Levi is already scheduled from 07:00 to 15:00.',
    );
    expect(screen.getByLabelText('Worker')).toHaveValue('w-1');
    expect(screen.getByLabelText('Site')).toHaveValue('harbor');
    expect(screen.getByLabelText('Start date')).toHaveValue('2026-12-08');
    expect(screen.getByLabelText('End date')).toHaveValue('2026-12-08');
    expect(screen.getByLabelText('Start time')).toHaveValue('08:00');
    expect(screen.getByLabelText('End time')).toHaveValue('16:00');
  });
});
