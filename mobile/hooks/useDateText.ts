import { dayDifference, parseDay, type JobPost } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/i18n';
import { formatTime } from '@/services/format';

export function useDateText() {
  const { t } = useTranslation();
  const locale = useLocale();

  const date = (value: Date) =>
    value.toLocaleDateString(`${locale}-IN`, { weekday: 'short', day: 'numeric', month: 'short' });

  /** "Today", "Tomorrow", or "Sat, 26 Dec". */
  const day = (key: string) => {
    const value = parseDay(key);
    const away = dayDifference(new Date(), value);
    if (away === 0) return t('dates.today');
    if (away === 1) return t('dates.tomorrow');
    return date(value);
  };

  const hours = (job: Pick<JobPost, 'startsAt' | 'endsAt'>) =>
    `${formatTime(job.startsAt)} – ${formatTime(job.endsAt)}`;

  /** "24 Dec, 6:30 PM" for a moment in time. */
  const moment = (iso: string) => {
    const value = new Date(iso);
    return `${date(value)}, ${formatTime(value.getHours() * 60 + value.getMinutes())}`;
  };

  /** "Just now", "5 min ago", "3 h ago", "Yesterday", then the date, for a time in ms. */
  const ago = (at: number, now: number) => {
    const minutes = Math.floor((now - at) / 60_000);
    if (minutes < 1) return t('dates.justNow');
    if (minutes < 60) return t('dates.minutesAgo', { minutes });
    const hours = Math.floor(minutes / 60);
    if (hours < 24 && dayDifference(new Date(at), new Date(now)) === 0) {
      return t('dates.hoursAgo', { hours });
    }
    if (dayDifference(new Date(at), new Date(now)) === 1) return t('dates.yesterday');
    return date(new Date(at));
  };

  /** "6:30 PM" for a time in ms, as shown beside a message. */
  const clock = (at: number) => {
    const value = new Date(at);
    return formatTime(value.getHours() * 60 + value.getMinutes());
  };

  return { day, hours, moment, ago, clock };
}
