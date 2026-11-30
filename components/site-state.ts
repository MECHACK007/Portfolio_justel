/**
 * Petit état partagé hors React : "le site est prêt" (preloader terminé)
 * et ouverture du menu de contact. Évite un context + des re-rendus inutiles.
 */

/**
 * Script inline placé juste après le preloader : met les animations d'ouverture en pause jusqu'à la
 * première image réellement affichée (double requestAnimationFrame), puis les lance. Sans cela, sur un
 * appareil lent, la chronologie CSS démarre au calcul des styles et peut être déjà finie au 1er affichage.
 * Sans JavaScript : aucune pause, les animations démarrent normalement.
 */
export const preloaderGate = `(function(){var d=document.documentElement;d.classList.add("pre-wait");requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.remove("pre-wait");window.__preStart=performance.now()})})})();`;

const READY_EVENT = "site-ready";
const CONTACT_EVENT = "contact:open";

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
