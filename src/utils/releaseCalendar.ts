import { CinemaItem, Locale } from '../types/cinema';

export interface CountdownParts {
  isPast: boolean;
  days: number;
  hours: number;
  minutes: number;
  label: string;
}

export function getCountdownParts(
  releaseDateIso: string,
  nowMs: number,
  locale: Locale,
): CountdownParts {
  const targetMs = new Date(releaseDateIso).getTime();
  const diff = targetMs - nowMs;

  if (Number.isNaN(targetMs) || diff <= 0) {
    const releasedLabel =
      locale === 'kg' ? 'Чыкты' : locale === 'en' ? 'Out now' : 'Вышел';
    return { isPast: true, days: 0, hours: 0, minutes: 0, label: releasedLabel };
  }

  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (locale === 'kg') {
    const label =
      days > 0
        ? `${days} к ${hours} с`
        : hours > 0
          ? `${hours} с ${minutes} м`
          : `${minutes} м`;
    return { isPast: false, days, hours, minutes, label };
  }

  if (locale === 'en') {
    const label =
      days > 0
        ? `${days}d ${hours}h`
        : hours > 0
          ? `${hours}h ${minutes}m`
          : `${minutes}m`;
    return { isPast: false, days, hours, minutes, label };
  }

  const label =
    days > 0
      ? `${days} д ${hours} ч`
      : hours > 0
        ? `${hours} ч ${minutes} мин`
        : `${minutes} мин`;
  return { isPast: false, days, hours, minutes, label };
}

export function getDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortReleaseDate(
  releaseDateIso: string,
  locale: Locale,
): string {
  const date = new Date(releaseDateIso);
  if (Number.isNaN(date.getTime())) return '';

  const monthsRu = [
    'янв',
    'фев',
    'мар',
    'апр',
    'май',
    'июн',
    'июл',
    'авг',
    'сен',
    'окт',
    'ноя',
    'дек',
  ];
  const monthsKg = [
    'үчт',
    'бир',
    'жал',
    'чын',
    'буг',
    'кул',
    'тек',
    'баш',
    'аяк',
    'тог',
    'жет',
    'беш',
  ];
  const monthsEn = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const day = date.getDate();
  const mIdx = date.getMonth();
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  if (locale === 'kg') {
    return `${day}-${monthsKg[mIdx]} · ${hh}:${mm}`;
  }
  if (locale === 'en') {
    return `${monthsEn[mIdx]} ${day} · ${hh}:${mm}`;
  }
  return `${day} ${monthsRu[mIdx]} · ${hh}:${mm}`;
}

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function downloadCalendarIcs(item: CinemaItem): void {
  if (!item.releaseDate) return;
  const start = new Date(item.releaseDate);
  if (Number.isNaN(start.getTime())) return;
  const end = new Date(start.getTime() + 45 * 60 * 1000);

  const safeTitle = item.title.replace(/[\r\n]/g, ' ');
  const safeDesc = `${item.description.replace(/[\r\n]/g, ' ')} — YouTube: https://www.youtube.com/watch?v=${item.youtubeId}`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HayWey//Release Calendar//RU',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${item.id}@haywey`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:HayWey: ${safeTitle}`,
    `DESCRIPTION:${safeDesc}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    `DESCRIPTION:Premiere soon: ${safeTitle}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `haywey-${item.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getGoogleCalendarUrl(item: CinemaItem): string {
  if (!item.releaseDate) return 'https://calendar.google.com';
  const start = new Date(item.releaseDate);
  if (Number.isNaN(start.getTime())) return 'https://calendar.google.com';
  const end = new Date(start.getTime() + 45 * 60 * 1000);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `HayWey: ${item.title}`,
    dates: `${formatIcsDate(start)}/${formatIcsDate(end)}`,
    details: `${item.description}\n\nYouTube: https://www.youtube.com/watch?v=${item.youtubeId}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export type BrowserNotificationState =
  | 'unsupported'
  | 'default'
  | 'granted'
  | 'denied';

export function getNotificationState(): BrowserNotificationState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function triggerNativeNotification(title: string, body: string): boolean {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return false;
  }
  try {
    new Notification(title, { body });
    return true;
  } catch {
    return false;
  }
}
