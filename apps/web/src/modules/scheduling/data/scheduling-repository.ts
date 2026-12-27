import type { PrismaClient } from '@repo/database';
import type { LocalDate, Weekday } from '../domain/time';
import type { AvailabilityConfig, BusyEntry, DateException, WeeklyWindow } from '../domain/types';
import { dateColumnValue, localDateOfColumn, minuteOfDay } from './time-columns';

// The only place in this module that touches the database. It reads configuration and calendar facts and
// hands the pure engine plain data; it never decides what is available.

/** Slice 1 reads for anonymous visitors only; availability reveals start times, never why a time is taken. */
export interface SchedulingSetup {
  readonly staffId: string;
  readonly config: AvailabilityConfig;
}

/** The business time zone from the settings, or null before they exist. */
export async function loadBusinessTimeZone(db: PrismaClient): Promise<string | null> {
  const profile = await db.businessProfile.findUnique({
    where: { id: 1 },
    select: { timezone: true },
  });
  return profile?.timezone ?? null;
}

/** The stylist whose calendar is offered (R1 has one active stylist; the oldest if there were ever more). */
export async function loadBookableStaffId(db: PrismaClient): Promise<string | null> {
  const staff = await db.staff.findFirst({
    where: { isActive: true },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: { id: true },
  });
  return staff?.id ?? null;
}

/**
 * The stylist whose calendar is offered and the scheduling settings. Null when either is missing: nothing is invented to fill the gap.
 */
export async function loadSchedulingSetup(db: PrismaClient): Promise<SchedulingSetup | null> {
  const [staffId, profile] = await Promise.all([
    loadBookableStaffId(db),
    db.businessProfile.findUnique({ where: { id: 1 } }),
  ]);
  if (!staffId || !profile) return null;
  return {
    staffId,
    config: {
      timeZone: profile.timezone,
      minNoticeMinutes: profile.minNoticeMinutes,
      bookingHorizonDays: profile.bookingHorizonDays,
      slotGranularityMinutes: profile.slotGranularityMinutes,
      dailyCap: profile.dailyCap,
    },
  };
}

export interface CalendarRange {
  readonly fromDate: LocalDate;
  readonly toDate: LocalDate;
  /** The range as instants: the start of fromDate and the start of the day after toDate, local time. */
  readonly fromMs: number;
  readonly toMs: number;
}

export interface CalendarData {
  readonly weeklyWindows: WeeklyWindow[];
  readonly exceptions: DateException[];
  readonly busy: BusyEntry[];
}

/** Weekly hours, date exceptions in range, and the active entries that overlap the range. */
export async function loadCalendarData(
  db: PrismaClient,
  staffId: string,
  range: CalendarRange,
): Promise<CalendarData> {
  const [rules, exceptions, entries] = await Promise.all([
    db.availabilityRule.findMany({ where: { staffId } }),
    db.availabilityException.findMany({
      where: {
        staffId,
        localDate: { gte: dateColumnValue(range.fromDate), lte: dateColumnValue(range.toDate) },
      },
    }),
    // ADR-0006: only ACTIVE entries block the calendar. An entry overlaps the range if it starts before the
    // range ends and ends after the range starts (half-open, like the exclusion constraint).
    db.scheduleEntry.findMany({
      where: {
        staffId,
        status: 'ACTIVE',
        startAt: { lt: new Date(range.toMs) },
        endAt: { gt: new Date(range.fromMs) },
      },
      select: { kind: true, startAt: true, endAt: true },
    }),
  ]);

  return {
    weeklyWindows: rules.map((rule) => ({
      weekday: rule.weekday as Weekday,
      startMinute: minuteOfDay(rule.startLocal, 'start'),
      endMinute: minuteOfDay(rule.endLocal, 'end'),
      validFrom: rule.validFrom ? localDateOfColumn(rule.validFrom) : null,
      validTo: rule.validTo ? localDateOfColumn(rule.validTo) : null,
    })),
    exceptions: exceptions.map((exception) => ({
      localDate: localDateOfColumn(exception.localDate),
      kind: exception.kind,
      startMinute: exception.startLocal ? minuteOfDay(exception.startLocal, 'start') : null,
      endMinute: exception.endLocal ? minuteOfDay(exception.endLocal, 'end') : null,
    })),
    busy: entries.map((entry) => ({
      kind: entry.kind,
      startMs: entry.startAt.getTime(),
      endMs: entry.endAt.getTime(),
    })),
  };
}
