// src/components/IngredientSwaps.jsx
// -------------------------------------------------------
// Renders the ingredient list.
// For each ingredient that has a "swap" suggestion, we show
// a small toggle so the user can flip between the original
// and the substitute ingredient.
//
// WHY a toggle instead of always showing the swap:
//   - Keeps the list readable by default
//   - Makes the substitution feel interactive / discoverable
// -------------------------------------------------------

import { useState } from 'react';
import { scaleQuantity } from '../lib/parseRecipe';

export default function IngredientSwaps({ ingredients, servings, baseServings }) {
  // Track which ingredients have been "swapped" by the user
  // Key: ingredient name, Value: boolean (true = showing swap)
  const [swapped, setSwapped] = useState({});

  const scaleFactor = servings / baseServings;

  function toggleSwap(name) {
    setSwapped((prev) => ({ ...prev, [name]: !prev[name] }));
  }

  return (
    <ul className="ingredient-list" aria-label="Ingredients">
      {ingredients.map((ing) => {
        const isSwapped = swapped[ing.name];
        const scaledQty = scaleQuantity(ing.quantity, scaleFactor);
        const displayName = isSwapped && ing.swap ? ing.swap : ing.name;

        return (
          <li key={ing.name} className={`ingredient-item ${isSwapped ? 'ingredient-swapped' : ''}`}>
            <span className="ingredient-bullet">•</span>

            <span className="ingredient-text">
              <strong className="ingredient-qty">{scaledQty}</strong>{' '}
              <span className="ingredient-name">{displayName}</span>
            </span>

            {/* Only render the swap button if this ingredient has a substitute */}
            {ing.swap && (
              <button
                type="button"
                className={`swap-btn ${isSwapped ? 'swap-active' : ''}`}
                onClick={() => toggleSwap(ing.name)}
                aria-label={
                  isSwapped
                    ? `Revert to ${ing.name}`
                    : `Swap ${ing.name} with ${ing.swap}`
                }
                title={isSwapped ? `Original: ${ing.name}` : `Substitute: ${ing.swap}`}
              >
                {isSwapped ? '↩ Undo' : '⇄ Swap'}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
