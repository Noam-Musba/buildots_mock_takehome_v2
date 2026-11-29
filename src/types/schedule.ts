export type SiteId = 'north-tower' | 'harbor' | 'metro';

export interface Site {
  id: SiteId;
  name: string;
}

export interface Worker {
  id: string;
  name: string;
  trade: string;
}

export interface Shift {
  id: string;
  workerId: string;
  workerName: string;
  trade: string;
  siteId: SiteId;
  siteName: string;
  date: string;
  startTime: string;
  endTime: string;
}

export interface ShiftInput {
  workerId: string;
  siteId: SiteId;
  date: string;
  startTime: string;
  endTime: string;
}

export interface ShiftQuery {
  siteId?: SiteId | 'all';
}
