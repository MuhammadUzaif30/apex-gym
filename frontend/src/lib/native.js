/**
 * Link to the Android app, which shows this same website from inside the app.
 * In a normal browser `isApp` is false and everything here falls back to the browser's own features.
 */
const bridge = window.ApexAndroid;

export const isApp = Boolean(bridge);

/** The Android emulator can crash when a page does heavy work on its simulated graphics card. */
export const isEmulator = bridge ? bridge.isEmulator() : false;

/** Where the backend is. Empty in a browser, because there the website and the API share one address. */
export const serverUrl = bridge ? bridge.getServerUrl() : '';

/** Full address of a file kept on the backend, such as a profile photo. */
export const fileUrl = (path) => (path?.startsWith('/uploads/') ? serverUrl + path : path);

export const cameraBlockedText = isApp
  ? 'Camera access is blocked. Allow it in Android Settings > Apps > Apex Gym > Permissions, then try again.'
  : 'Camera access is blocked. Allow it in the browser address bar, then try again.';

export const copyText = async (text) => (bridge ? bridge.copyText(text) : navigator.clipboard.writeText(text));

export const printPage = () => (bridge ? bridge.printPage() : window.print());

/** Only for the app: a browser prints from its own window. */
export const printHtml = (title, html) => bridge.printHtml(title, html);

export function saveImage(fileName, dataUrl) {
  if (bridge) { bridge.saveImage(fileName, dataUrl); return; }
  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  link.click();
}

export const keepScreenOn = (on) => bridge?.keepScreenOn(on);

export const openServerSettings = () => bridge?.openServerSettings();

export const reportServerUnreachable = () => bridge?.serverUnreachable();
