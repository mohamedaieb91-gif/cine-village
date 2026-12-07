/**
 * Retarde l'appel d'une fonction jusqu'à ce qu'elle ne soit plus sollicitée pendant `delay` ms.
 * Utilisé pour la recherche en temps réel : on n'interroge l'API qu'une fois la frappe terminée.
 *
 * @template {(...args: any[]) => void} T
 * @param {T} callback
 * @param {number} delay Délai en millisecondes.
 * @returns {T & { cancel: () => void }}
 */
export function debounce(callback, delay) {
  let timeoutId;

  const debounced = (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback(...args), delay);
  };

  debounced.cancel = () => clearTimeout(timeoutId);
  return debounced;
}
