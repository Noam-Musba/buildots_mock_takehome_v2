import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createShift,
  listShifts,
  resetMockSchedule,
  ShiftConflictError,
  updateShift,
} from './scheduleApi';

describe('scheduleApi', () => {
  beforeEach(() => {
    resetMockSchedule();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  it('filters shifts by site', async () => {
    const result = await listShifts({ siteId: 'north-tower' });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((shift) => shift.siteId === 'north-tower')).toBe(true);
  });

  it('rejects overlapping shifts for the same worker', async () => {
    await expect(
      createShift({
        workerId: 'w-1',
        siteId: 'harbor',
        startDate: '2026-11-30',
        startTime: '10:00',
        endDate: '2026-11-30',
        endTime: '12:00',
      }),
    ).rejects.toBeInstanceOf(ShiftConflictError);
  });

  it('creates an overnight shift and detects conflicts on the next day', async () => {
    const overnightShift = await createShift({
      workerId: 'w-2',
      siteId: 'harbor',
      startDate: '2026-12-08',
      startTime: '22:00',
      endDate: '2026-12-09',
      endTime: '06:00',
    });

    expect(overnightShift.endTime).toBe('06:00');

    await expect(
      createShift({
        workerId: 'w-2',
        siteId: 'metro',
        startDate: '2026-12-09',
        startTime: '05:00',
        endDate: '2026-12-09',
        endTime: '08:00',
      }),
    ).rejects.toThrow(
      'Avi Bar is already scheduled from 2026-12-08 at 22:00 to 2026-12-09 at 06:00.',
    );
  });

  it('updates an existing shift', async () => {
    const updated = await updateShift('SH-2201', {
      workerId: 'w-1',
      siteId: 'north-tower',
      startDate: '2026-11-30',
      startTime: '22:00',
      endDate: '2026-12-01',
      endTime: '06:00',
    });

    expect(updated.startTime).toBe('22:00');
    expect(updated.endTime).toBe('06:00');
  });
});
