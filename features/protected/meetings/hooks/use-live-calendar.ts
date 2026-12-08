'use client';

import { useMemo, useState } from 'react';
import { addMonths, monthDays, monthRange, monthTitle } from '../data/meetings-data';
import type { CalendarDay, LiveCalendarState } from '../types';
import { useLiveAgenda } from './use-live-agenda';

// Month calendar of the person's live sessions. Without a chosen day it shows the next one with sessions of that month
export const useLiveCalendar = (slug: string, today: string): LiveCalendarState => {
  const [month, setMonth] = useState(today.slice(0, 7));
  const [date, setDate] = useState('');
  const { data, error, isLoading, reload } = useLiveAgenda(slug, monthRange(month));
  const days = useMemo(() => monthDays(month, data?.sessions ?? []), [month, data]);
  const busy = days.filter((d) => d.sessions.length > 0);
  const selected: CalendarDay | null = busy.find((d) => d.date === date) ?? busy.find((d) => d.date >= today) ?? busy[0] ?? null;

  const open = (next: string): void => {
    setMonth(next);
    setDate('');
  };
  return {
    title: monthTitle(month),
    days,
    selected,
    total: data?.sessions.length ?? 0,
    isCurrentMonth: month === today.slice(0, 7),
    isLoading,
    error,
    reload,
    select: setDate,
    move: (months): void => open(addMonths(month, months)),
    goToday: (): void => open(today.slice(0, 7)),
  };
};
