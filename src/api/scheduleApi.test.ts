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
        date: '2026-11-30',
        startTime: '10:00',
        endTime: '12:00',
      }),
    ).rejects.toBeInstanceOf(ShiftConflictError);
  });

  it('updates an existing shift', async () => {
    const updated = await updateShift('SH-2201', {
      workerId: 'w-1',
      siteId: 'north-tower',
      date: '2026-11-30',
      startTime: '06:00',
      endTime: '14:00',
    });

    expect(updated.startTime).toBe('06:00');
    expect(updated.endTime).toBe('14:00');
  });
});
