/**
 * Petit état partagé hors React : "le site est prêt" (preloader terminé ou déjà vu)
 * et ouverture du menu de contact. Évite un context + des re-rendus inutiles.
 */

export const SEEN_KEY = "djp:preloader-seen";
const READY_EVENT = "site-ready";
const CONTACT_EVENT = "contact:open";

/** Script inline exécuté avant l'hydratation : masque le preloader s'il a déjà été vu. */
export const earlyScript = `try{if(sessionStorage.getItem("${SEEN_KEY}")){var d=document.documentElement;d.dataset.seen="1";d.dataset.ready="1"}}catch(e){}`;

export function markReady() {
  document.documentElement.dataset.ready = "1";
  window.dispatchEvent(new Event(READY_EVENT));
}

export function subscribeReady(cb: () => void) {
  window.addEventListener(READY_EVENT, cb);
  return () => window.removeEventListener(READY_EVENT, cb);
}

export const getReadySnapshot = () => document.documentElement.dataset.ready === "1";
export const getReadyServerSnapshot = () => false;

export function openContactMenu() {
  window.dispatchEvent(new Event(CONTACT_EVENT));
}

export function onContactOpen(cb: () => void) {
  window.addEventListener(CONTACT_EVENT, cb);
  return () => window.removeEventListener(CONTACT_EVENT, cb);
}

const REASON_EVENT = "contact:reason";

/** Présélectionne un motif dans le formulaire de contact (ex. « Invitation conférence »). */
export const REASON_KEY = "djp:reason";

export function selectContactReason(reason: string) {
  // Mémorisé pour le cas où le formulaire n'est pas sur la page courante (navigation vers l'accueil)
  try {
    sessionStorage.setItem(REASON_KEY, reason);
  } catch {}
  window.dispatchEvent(new CustomEvent(REASON_EVENT, { detail: reason }));
}

export function onContactReason(cb: (reason: string) => void) {
  const h = (e: Event) => cb((e as CustomEvent<string>).detail);
  window.addEventListener(REASON_EVENT, h);
  return () => window.removeEventListener(REASON_EVENT, h);
}
