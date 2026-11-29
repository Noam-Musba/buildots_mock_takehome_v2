import type { Shift, Site, Worker } from '../types/schedule';

export const sites: Site[] = [
  { id: 'north-tower', name: 'North Tower' },
  { id: 'harbor', name: 'Harbor Complex' },
  { id: 'metro', name: 'Metro Station' },
];

export const workers: Worker[] = [
  { id: 'w-1', name: 'Dana Levi', trade: 'Electrician' },
  { id: 'w-2', name: 'Avi Bar', trade: 'Plumber' },
  { id: 'w-3', name: 'Maya Azulay', trade: 'Site Engineer' },
  { id: 'w-4', name: 'Omer Cohen', trade: 'HVAC Technician' },
  { id: 'w-5', name: 'Neta Shalev', trade: 'Carpenter' },
];

export const seedShifts: Shift[] = [
  { id: 'SH-2201', workerId: 'w-1', workerName: 'Dana Levi', trade: 'Electrician', siteId: 'north-tower', siteName: 'North Tower', startDate: '2026-11-30', startTime: '07:00', endDate: '2026-11-30', endTime: '15:00' },
  { id: 'SH-2202', workerId: 'w-2', workerName: 'Avi Bar', trade: 'Plumber', siteId: 'harbor', siteName: 'Harbor Complex', startDate: '2026-11-30', startTime: '08:00', endDate: '2026-11-30', endTime: '16:00' },
  { id: 'SH-2203', workerId: 'w-3', workerName: 'Maya Azulay', trade: 'Site Engineer', siteId: 'north-tower', siteName: 'North Tower', startDate: '2026-12-01', startTime: '07:30', endDate: '2026-12-01', endTime: '15:30' },
  { id: 'SH-2204', workerId: 'w-4', workerName: 'Omer Cohen', trade: 'HVAC Technician', siteId: 'metro', siteName: 'Metro Station', startDate: '2026-12-01', startTime: '09:00', endDate: '2026-12-01', endTime: '17:00' },
  { id: 'SH-2205', workerId: 'w-5', workerName: 'Neta Shalev', trade: 'Carpenter', siteId: 'harbor', siteName: 'Harbor Complex', startDate: '2026-12-02', startTime: '06:30', endDate: '2026-12-02', endTime: '14:30' },
  { id: 'SH-2206', workerId: 'w-1', workerName: 'Dana Levi', trade: 'Electrician', siteId: 'metro', siteName: 'Metro Station', startDate: '2026-12-03', startTime: '08:00', endDate: '2026-12-03', endTime: '12:00' }
];
