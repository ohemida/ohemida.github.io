// The three apps share an origin. Only touch this app's keys, databases and worker.
import {LOOP, NAME} from '../../assets/loop.js';

const prefix = LOOP + '-';
export function profilePreview(user) {
  const {email, ...preview} = user;
  return preview;
}
export function removeGameKeys(store) {
  const keys = Array.from({length: store.length}, (_, i) => store.key(i));
  for (const key of keys) if (key?.startsWith(prefix)) store.removeItem(key);
}
function removeDB(name) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase(prefix + name);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error(`Close other ${NAME} tabs and try again.`));
  });
}
export async function clearDevice() {
  const scope = new URL('./', location.href).href;
  if (navigator.serviceWorker) {
    const reg = await navigator.serviceWorker.getRegistration(scope);
    if (reg?.scope === scope) {
      const sub = await reg.pushManager?.getSubscription();
      if (sub) await sub.unsubscribe();
      await reg.unregister();
    }
  }
  if (globalThis.indexedDB) await Promise.all(['media','appearance'].map(removeDB));
  if (globalThis.caches) {
    const names = await caches.keys();
    await Promise.all(names.filter(k => k.startsWith(prefix + 'shell:')).map(k => caches.delete(k)));
  }
  removeGameKeys(sessionStorage);
  removeGameKeys(localStorage);
  // Drop stale in-memory saves from any other open tab of the same game.
  if ('BroadcastChannel' in globalThis) {
    const c = new BroadcastChannel(prefix + 'reset');
    c.postMessage('reset');
    c.close();
  }
  location.replace(scope);
}
export function watchReset() {
  if (!('BroadcastChannel' in globalThis)) return;
  const c = new BroadcastChannel(prefix + 'reset');
  c.onmessage = event => {
    if (event.data === 'reset') location.replace(new URL('./', location.href).href);
  };
}
