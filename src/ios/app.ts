/*
 * The iPhone app is this same game, built with `--mode ios` and wrapped by Capacitor. Everything
 * the web page can't do well inside an app goes through here. In the website's build IOS_APP is
 * false, so none of the native code is included.
 */
export const IOS_APP = import.meta.env.MODE === 'ios';

const PUBLIC_SITE = 'https://angusfisher1.github.io/feed-the-jars/';

/** Where links should send people. The app's own address only means something inside the app. */
export const siteUrl = () =>
  IOS_APP ? PUBLIC_SITE : new URL(import.meta.env.BASE_URL, window.location.origin).toString();

const native = IOS_APP ? import('./native') : null;

export type Buzz = 'chip' | 'undo' | 'win';

/** A small tap from the phone. The website stays still, and so does a phone with haptics off. */
export function buzz(kind: Buzz): void {
  void native?.then((n) => n.buzz(kind)).catch(() => undefined);
}

export async function copyText(text: string): Promise<void> {
  if (native) return (await native).copyText(text);
  await navigator.clipboard.writeText(text);
}

/** The iPhone share sheet, with the picture and the link. Resolves when it closes. */
export async function shareImage(image: Blob, title: string, url: string): Promise<void> {
  if (native) return (await native).shareImage(image, title, url);
  const file = new File([image], 'feed-the-jars-split.png', { type: 'image/png' });
  await navigator.share({ files: [file], title, url });
}

/*
 * iOS may clear a web view's storage when the phone runs low on space. The app keeps a second
 * copy of the save where iOS won't, and puts it back if the first one ever goes missing.
 */
export function backUpSave(key: string, json: string): void {
  void native?.then((n) => n.backUp(key, json)).catch(() => undefined);
}

export async function restoreSave(key: string): Promise<void> {
  if (!native) return;
  try {
    if (localStorage.getItem(key) !== null) return;
    const json = await (await native).readBackUp(key);
    if (json !== null) localStorage.setItem(key, json);
  } catch {
    // Nothing to put back: the game starts fresh, as it would have anyway.
  }
}

export const remindersOn = async () => (native ? (await native).remindersOn() : false);

/** Ask iOS if needed, then schedule. False when notifications aren't allowed. */
export const turnOnReminders = async (days: Date[]) =>
  native ? (await native).turnOnReminders(days) : false;

export async function turnOffReminders(): Promise<void> {
  await (await native)?.turnOffReminders();
}

/** Keep reminders that are already on in step with the payday date. */
export function refreshReminders(days: Date[]): void {
  void native?.then((n) => n.refreshReminders(days)).catch(() => undefined);
}
