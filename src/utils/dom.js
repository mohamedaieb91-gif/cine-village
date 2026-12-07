/**
 * Crée un élément DOM de façon déclarative.
 * Le texte est toujours inséré via textContent (aucun risque d'injection HTML).
 *
 * @param {string} tag Nom de la balise.
 * @param {Record<string, unknown>} [props] className, textContent ou attributs HTML.
 * @param {Array<Node | string | null | undefined | false>} [children] Enfants (les valeurs vides sont ignorées).
 * @returns {HTMLElement}
 */
export function createElement(tag, props = {}, children = []) {
  const element = document.createElement(tag);

  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;

    if (key === 'className') element.className = String(value);
    else if (key === 'textContent') element.textContent = String(value);
    else element.setAttribute(key, value === true ? '' : String(value));
  }

  element.append(...children.filter((child) => child !== null && child !== undefined && child !== false));
  return element;
}

/**
 * Renvoie l'élément correspondant au sélecteur, ou lève une erreur explicite s'il manque.
 * @param {string} selector
 * @returns {HTMLElement}
 */
export function getRequiredElement(selector) {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`Élément introuvable dans la page : ${selector}`);
  return element;
}
