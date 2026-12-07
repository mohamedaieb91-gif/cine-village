/**
 * Met à jour une zone de statut (role="status", aria-live="polite").
 * Le message est annoncé par les lecteurs d'écran et stylé selon son état.
 *
 * @param {HTMLElement} element
 * @param {'idle' | 'loading' | 'success' | 'info' | 'error'} state
 * @param {string} [message]
 */
export function setStatus(element, state, message = '') {
  element.dataset.state = state;
  element.textContent = message;
}
