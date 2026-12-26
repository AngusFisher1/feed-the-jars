/* The Capacitor side of ./app. Only the iPhone build loads this file. */
import { Clipboard } from '@capacitor/clipboard';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Preferences } from '@capacitor/preferences';
import { Share } from '@capacitor/share';
import type { Buzz } from './app';

export function buzz(kind: Buzz): Promise<void> {
  if (kind === 'win') return Haptics.notification({ type: NotificationType.Success });
  return Haptics.impact({ style: kind === 'chip' ? ImpactStyle.Medium : ImpactStyle.Light });
}

export const copyText = (text: string) => Clipboard.write({ string: text });

function base64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]!);
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the picture'));
    reader.readAsDataURL(blob);
  });
}

export async function shareImage(image: Blob, title: string, url: string): Promise<void> {
  const { uri } = await Filesystem.writeFile({
    path: 'feed-the-jars-split.png',
    directory: Directory.Cache,
    data: await base64(image),
  });
  await Share.share({ title, url, files: [uri] });
}

export const backUp = (key: string, value: string) => Preferences.set({ key, value });
export const readBackUp = async (key: string) => (await Preferences.get({ key })).value;

// One change to the schedule at a time, so a refresh can't land in the middle of turning it off.
let queue: Promise<unknown> = Promise.resolve();
function inTurn<T>(job: () => Promise<T>): Promise<T> {
  const next = queue.then(job, job);
  queue = next;
  return next;
}

const pending = async () => (await LocalNotifications.getPending()).notifications;

async function clear(): Promise<void> {
  const notifications = (await pending()).map(({ id }) => ({ id }));
  if (notifications.length > 0) await LocalNotifications.cancel({ notifications });
}

async function schedule(days: Date[]): Promise<void> {
  await clear();
  await LocalNotifications.schedule({
    notifications: days.map((at, i) => ({
      id: i + 1,
      title: "It's payday",
      body: 'Your dollars need jobs. Feed the jars?',
      schedule: { at },
    })),
  });
}

/** iOS holds the schedule, so it is also the record of whether reminders are on. */
export const remindersOn = () => inTurn(async () => (await pending()).length > 0);

export const turnOnReminders = (days: Date[]) =>
  inTurn(async () => {
    const { display } = await LocalNotifications.requestPermissions();
    if (display !== 'granted') return false;
    await schedule(days);
    return true;
  });

export const turnOffReminders = () => inTurn(clear);

export const refreshReminders = (days: Date[]) =>
  inTurn(async () => {
    if ((await pending()).length > 0) await schedule(days);
  });
