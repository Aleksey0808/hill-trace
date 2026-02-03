// utils/helpers.js
export const getNextEvent = (person) => {
  if (!person) return null;

  // поддержка разных форматов:
  // 1) person.events: [{ label, date }] где date = 'YYYY-MM-DD'
  // 2) person.birthday: 'YYYY-MM-DD'
  const events = [];

  if (Array.isArray(person.events)) {
    person.events.forEach(e => {
      if (e && e.date) {
        events.push({
          label: e.label || 'Event',
          date: e.date,
        });
      }
    });
  }

  if (person.birthday) {
    events.push({
      label: 'Birthday',
      date: person.birthday,
    });
  }

  if (events.length === 0) return null;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const normalizeToNextOccurrence = (dateStr) => {
    // ожидаем 'YYYY-MM-DD'
    const parts = String(dateStr).split('-');
    if (parts.length < 3) return null;

    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    if (Number.isNaN(month) || Number.isNaN(day)) return null;

    // ближайшее наступление по месяцу/дню (каждый год повторяется)
    let candidate = new Date(startOfToday.getFullYear(), month, day);
    if (candidate < startOfToday) {
      candidate = new Date(startOfToday.getFullYear() + 1, month, day);
    }
    return candidate;
  };

  const diffInDays = (from, to) => {
    const ms = to.getTime() - from.getTime();
    return Math.ceil(ms / (1000 * 60 * 60 * 24));
  };

  const upcoming = events
    .map(e => {
      const nextDate = normalizeToNextOccurrence(e.date);
      if (!nextDate) return null;

      return {
        label: e.label,
        date: nextDate.toISOString(),
        daysUntil: diffInDays(startOfToday, nextDate),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.daysUntil - b.daysUntil)[0];

  return upcoming || null;
};

// utils/helpers.js
export const formatDate = (dateStr) => {
  if (!dateStr) return '';

  // поддержка 'YYYY-MM-DD' и ISO
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) {
    // пробуем руками разобрать 'YYYY-MM-DD'
    const parts = String(dateStr).split('-');
    if (parts.length < 3) return String(dateStr);

    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    const dd = new Date(y, m, day);
    if (Number.isNaN(dd.getTime())) return String(dateStr);

    return dd.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
  }

  return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
};

export const getUpcomingReminders = (reminders) => {
  const now = new Date();
  const upcoming = reminders.filter(reminder => {
    // Преобразуем дату напоминания в объект Date
    const reminderDate = new Date(reminder.date);
    return reminderDate > now && !reminder.completed; // Фильтруем только будущие напоминания
  });

  // Сортируем напоминания по дате (от ближайших к дальним)
  upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));

  return upcoming;
};

// utils/helpers.js
export const getGiftsByPerson = (gifts, personId) => {
  if (!Array.isArray(gifts) || !personId) return [];

  const matchPersonId = (gift) => {
    if (!gift) return false;

    // поддержка разных ключей
    const pid =
      gift.personId ??
      gift.person_id ??
      gift.ownerId ??
      gift.userId ??
      gift.contactId;

    return String(pid) === String(personId);
  };

  const safeTime = (value) => {
    if (!value) return 0;
    const t = new Date(value).getTime();
    return Number.isNaN(t) ? 0 : t;
  };

  // фильтр
  const list = gifts.filter(matchPersonId);

  // сортировка: сначала по createdAt/date, если нет — по id (если похоже на timestamp)
  list.sort((a, b) => {
    const ta =
      safeTime(a.createdAt) ||
      safeTime(a.date) ||
      (a.id && !Number.isNaN(Number(a.id)) ? Number(a.id) : 0);

    const tb =
      safeTime(b.createdAt) ||
      safeTime(b.date) ||
      (b.id && !Number.isNaN(Number(b.id)) ? Number(b.id) : 0);

    return tb - ta; // новые сверху
  });

  return list;
};

// utils/helpers.js
export const getAllUpcomingEvents = (people) => {
  if (!Array.isArray(people) || people.length === 0) return [];

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffInDays = (from, to) => {
    const ms = to.getTime() - from.getTime();
    return Math.ceil(ms / (1000 * 60 * 60 * 24));
  };

  // Берём месяц/день из любой даты (YYYY-MM-DD, ISO, Date)
  const getMonthDay = (dateValue) => {
    if (!dateValue) return null;

    // если пришёл YYYY-MM-DD — парсим вручную (чтобы не зависеть от таймзоны)
    const str = String(dateValue);
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const [y, m, d] = str.split('-').map(n => parseInt(n, 10));
      if (!y || !m || !d) return null;
      return { month: m - 1, day: d };
    }

    // иначе пробуем Date-парсер
    const dt = new Date(dateValue);
    if (Number.isNaN(dt.getTime())) return null;

    return { month: dt.getMonth(), day: dt.getDate() };
  };

  const normalizeToNextOccurrence = (dateValue) => {
    const md = getMonthDay(dateValue);
    if (!md) return null;

    let candidate = new Date(startOfToday.getFullYear(), md.month, md.day);
    if (candidate < startOfToday) {
      candidate = new Date(startOfToday.getFullYear() + 1, md.month, md.day);
    }
    return candidate;
  };

  const result = [];

  people.forEach(person => {
    if (!person) return;

    // ✅ ТВОЙ ФОРМАТ: importantDates
    if (Array.isArray(person.importantDates)) {
      person.importantDates.forEach(d => {
        if (!d || !d.date) return;

        const nextDate = normalizeToNextOccurrence(d.date);
        if (!nextDate) return;

        // красивый label как у тебя в UI
        const label =
          d.type === 'birthday'
            ? 'Birthday'
            : d.type === 'anniversary'
              ? 'Anniversary'
              : (d.label || 'Event');

        result.push({
          person,
          event: {
            id: d.id,
            type: d.type,
            label,
            date: nextDate.toISOString(),      // EventsScreen использует formatDate(...)
            daysUntil: diffInDays(startOfToday, nextDate),
          },
        });
      });
    }

    // (опционально) поддержка старых форматов, если вдруг где-то остались:
    // person.events / person.birthday
    if (Array.isArray(person.events)) {
      person.events.forEach(e => {
        if (!e || !e.date) return;
        const nextDate = normalizeToNextOccurrence(e.date);
        if (!nextDate) return;

        result.push({
          person,
          event: {
            label: e.label || 'Event',
            date: nextDate.toISOString(),
            daysUntil: diffInDays(startOfToday, nextDate),
          },
        });
      });
    }

    if (person.birthday) {
      const nextDate = normalizeToNextOccurrence(person.birthday);
      if (nextDate) {
        result.push({
          person,
          event: {
            label: 'Birthday',
            date: nextDate.toISOString(),
            daysUntil: diffInDays(startOfToday, nextDate),
          },
        });
      }
    }
  });

  result.sort((a, b) => a.event.daysUntil - b.event.daysUntil);
  return result;
};