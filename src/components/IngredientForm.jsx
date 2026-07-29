// src/components/IngredientForm.jsx
// -------------------------------------------------------
// The starting screen: a text area + submit button.
// Responsible for:
//   - Showing an empty-state nudge if the user clicks submit with nothing typed
//   - Disabling the button while a request is in-flight (prevents double submissions)
//   - Notifying the parent (App) to start the API call via onSubmit prop
// -------------------------------------------------------

import { useState } from 'react';

// A handful of popular ingredients shown as quick-add chips
// so the user can demo the app without typing anything
const QUICK_CHIPS = ['🥚 Eggs', '🌿 Spinach', '🧀 Cheddar', '🍚 Rice', '🧅 Onion', '🍅 Tomato', '🧄 Garlic', '🥛 Milk'];

export default function IngredientForm({ onSubmit, isLoading }) {
  const [text, setText] = useState('');
  const [showEmptyError, setShowEmptyError] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();

    // WHY: Don't call the API for empty input — saves an unnecessary round trip
    // and gives the user friendly guidance instead of an API error message.
    if (!trimmed) {
      setShowEmptyError(true);
      return;
    }

    setShowEmptyError(false);
    onSubmit(trimmed);
  }

  function handleChipClick(chip) {
    // Strip the emoji + space before the ingredient name
    const word = chip.replace(/^\S+\s/, '');
    // Append to existing text with a comma if needed
    setText((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed}, ${word}` : word;
    });
    setShowEmptyError(false);
  }

  function handleChange(e) {
    setText(e.target.value);
    if (e.target.value.trim()) setShowEmptyError(false);
  }

  return (
    <form className="ingredient-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>What's in your fridge?</h2>
        <p className="form-subtitle">Type whatever you have — we'll turn it into a recipe ✨</p>
      </div>

      <textarea
        id="ingredients-input"
        className={`ingredient-textarea ${showEmptyError ? 'textarea-error' : ''}`}
        value={text}
        onChange={handleChange}
        placeholder="e.g. eggs, spinach, leftover rice, cheddar, garlic..."
        rows={4}
        disabled={isLoading}
        aria-label="Enter your ingredients"
        aria-describedby="ingredients-hint"
      />

      {/* Empty state error — shown inline, not a modal, so it doesn't disrupt flow */}
      {showEmptyError && (
        <p className="empty-error" role="alert">
          Please enter at least one ingredient first 🥄
        </p>
      )}

      {/* Quick-add chips for fast demo / exploration */}
      <div className="chips-row" aria-label="Quick add ingredients">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            className="chip"
            onClick={() => handleChipClick(chip)}
            disabled={isLoading}
          >
            {chip}
          </button>
        ))}
      </div>

      <button
        id="generate-recipe-btn"
        type="submit"
        className="submit-btn"
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Generating recipe…
          </>
        ) : (
          '🍳 Generate Recipe'
        )}
      </button>

      <p id="ingredients-hint" className="form-hint">
        Separate ingredients with commas. Be as vague or specific as you like!
      </p>
    </form>
  );
}
