import notifee, { TriggerType, AndroidImportance } from '@notifee/react-native';

export const initNotifications = async () => {
  await notifee.requestPermission();

  if (Platform.OS === 'android') {
    await notifee.createChannel({
      id: 'reminders',
      name: 'Напоминания',
      importance: AndroidImportance.DEFAULT,
    });
  }
};

export const scheduleDateReminders = async (reminders) => {
  await notifee.cancelTriggerNotifications(); // очищаем старые

  const CHANNEL_ID = 'reminders';

  for (const r of reminders) {
    if (r.completed) continue;

    const [year, month, day] = r.date.split('-').map(Number);
    const triggerDate = new Date(year, month - 1, day, 9, 0, 0); // 9:00

    if (triggerDate.getTime() < Date.now()) continue; // прошлое — пропускаем

    await notifee.createTriggerNotification(
      {
        id: r.id,
        title: `Напоминание: ${r.title}`,
        body: r.notes || 'Сегодня важная дата',
        android: {
          channelId: CHANNEL_ID,
          smallIcon: 'ic_launcher',
        },
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: triggerDate.getTime(),
        alarmManager: { allowWhileIdle: true },
      }
    );
  }
};