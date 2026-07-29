// src/components/ServingsControl.jsx
// -------------------------------------------------------
// A simple +/- number control that changes the serving count.
// The parent (App) passes the current servings and a setter,
// and this component just fires the callback — it owns no state.
// -------------------------------------------------------

export default function ServingsControl({ servings, baseServings, onChange }) {
  const MIN = 1;
  const MAX = 20;

  function decrement() {
    if (servings > MIN) onChange(servings - 1);
  }

  function increment() {
    if (servings < MAX) onChange(servings + 1);
  }

  return (
    <div className="servings-control">
      <span className="servings-label">Servings</span>

      <div className="servings-buttons">
        <button
          type="button"
          className="servings-btn"
          onClick={decrement}
          disabled={servings <= MIN}
          aria-label="Decrease servings"
        >
          −
        </button>

        <span className="servings-count" aria-live="polite">
          {servings}
        </span>

        <button
          type="button"
          className="servings-btn"
          onClick={increment}
          disabled={servings >= MAX}
          aria-label="Increase servings"
        >
          +
        </button>
      </div>

      {/* Show reset hint when the user has deviated from the base */}
      {servings !== baseServings && (
        <button
          type="button"
          className="servings-reset"
          onClick={() => onChange(baseServings)}
          aria-label={`Reset to ${baseServings} servings`}
        >
          Reset to {baseServings}
        </button>
      )}
    </div>
  );
}
