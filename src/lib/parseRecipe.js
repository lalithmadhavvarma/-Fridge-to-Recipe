// src/lib/parseRecipe.js
// -------------------------------------------------------
// This file validates that the JSON the server returns
// actually matches the shape our UI expects.
//
// WHY: The LLM might return a perfectly valid JSON object
// that is still missing fields our components depend on.
// Without this check, we'd get cryptic "cannot read property
// of undefined" crashes deep inside the render tree.
// Much better to fail loudly here with a human-readable message.
// -------------------------------------------------------

export function parseRecipe(data) {
  // If it's a string, try to parse it as JSON first
  let recipe = data;
  if (typeof data === 'string') {
    try {
      recipe = JSON.parse(data);
    } catch {
      throw new Error('Response was not valid JSON.');
    }
  }

  // Must be a plain object (not an array, not null)
  if (!recipe || typeof recipe !== 'object' || Array.isArray(recipe)) {
    throw new Error('Recipe must be a JSON object.');
  }

  // Validate "title"
  if (!recipe.title || typeof recipe.title !== 'string') {
    throw new Error('Recipe is missing a valid "title" field.');
  }

  // Validate "baseServings"
  if (
    typeof recipe.baseServings !== 'number' ||
    !Number.isFinite(recipe.baseServings) ||
    recipe.baseServings <= 0
  ) {
    throw new Error('Recipe is missing a valid "baseServings" number.');
  }

  // Validate "ingredients"
  if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
    throw new Error('Recipe must have at least one ingredient.');
  }
  recipe.ingredients.forEach((ing, i) => {
    if (!ing.name || typeof ing.name !== 'string') {
      throw new Error(`Ingredient #${i + 1} is missing a "name".`);
    }
    if (!ing.quantity || typeof ing.quantity !== 'string') {
      throw new Error(`Ingredient "${ing.name}" is missing a "quantity".`);
    }
    // swap can be a string or null — both are valid
    if (ing.swap !== null && ing.swap !== undefined && typeof ing.swap !== 'string') {
      throw new Error(`Ingredient "${ing.name}" has an invalid "swap" value.`);
    }
  });

  // Validate "steps"
  if (!Array.isArray(recipe.steps) || recipe.steps.length === 0) {
    throw new Error('Recipe must have at least one step.');
  }
  recipe.steps.forEach((step, i) => {
    if (typeof step.id !== 'number') {
      throw new Error(`Step #${i + 1} is missing an "id".`);
    }
    if (!step.instruction || typeof step.instruction !== 'string') {
      throw new Error(`Step #${step.id} is missing an "instruction".`);
    }
  });

  // All checks passed — return a clean, normalised copy
  return {
    title: recipe.title.trim(),
    baseServings: Math.round(recipe.baseServings),
    ingredients: recipe.ingredients.map((ing) => ({
      name: ing.name.trim(),
      quantity: ing.quantity.trim(),
      swap: ing.swap ? ing.swap.trim() : null,
    })),
    steps: recipe.steps.map((step) => ({
      id: step.id,
      instruction: step.instruction.trim(),
    })),
  };
}

// -------------------------------------------------------
// Scale a quantity string by a numeric factor.
//
// WHY: We only scale quantities we can confidently parse
// as numbers. Non-numeric strings like "a pinch" or "to taste"
// stay exactly as-is — scaling them would produce garbage text.
// -------------------------------------------------------
export function scaleQuantity(quantityStr, factor) {
  if (factor === 1) return quantityStr;

  const str = quantityStr.trim();

  // Match: whole number, decimal, or simple fraction (e.g. 1/2, 3/4)
  // Optionally followed by a unit (e.g. "2 cups", "1/2 tsp")
  const match = str.match(/^(\d+(?:\.\d+)?|\d+\/\d+)\s*(.*)$/);
  if (!match) return str; // can't parse → return unchanged

  let [, numPart, unit] = match;
  let value;

  if (numPart.includes('/')) {
    const [num, den] = numPart.split('/').map(Number);
    value = num / den;
  } else {
    value = parseFloat(numPart);
  }

  if (isNaN(value) || value === 0) return str;

  const scaled = value * factor;

  // Round to a reasonable number of decimal places
  const formatted =
    scaled % 1 === 0
      ? scaled.toString()
      : (Math.round(scaled * 4) / 4).toFixed(2).replace(/\.?0+$/, '');

  return unit ? `${formatted} ${unit}` : formatted;
}
