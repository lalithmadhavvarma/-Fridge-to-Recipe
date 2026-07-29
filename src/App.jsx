// src/App.jsx
// -------------------------------------------------------
// Top-level state lives here. Single data flow:
//   IngredientForm → handleSubmit → fetch /api/recipe
//                                 → parseRecipe()
//                                 → set recipe state
//                                 → RecipeView renders
//
// States:
//   input      - the raw ingredient text from the form
//   recipe     - the validated, parsed recipe object (null = not yet generated)
//   isLoading  - true while the API call is in-flight
//   error      - error message string (null = no error)
//   servings   - current serving count (drives scaling in RecipeView)
// -------------------------------------------------------

import { useState, useRef } from 'react';
import IngredientForm from './components/IngredientForm';
import RecipeView from './components/RecipeView';
import { parseRecipe } from './lib/parseRecipe';
import './App.css';

export default function App() {
  const [recipe, setRecipe] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [servings, setServings] = useState(2);

  // WHY useRef for the AbortController:
  //   We need to cancel a previous in-flight request when the user
  //   submits a new one. A ref is the right tool here because:
  //   a) It persists across renders without triggering a re-render itself
  //   b) We need to mutate it synchronously inside an event handler
  const abortControllerRef = useRef(null);

  async function handleSubmit(ingredientsText) {
    // Cancel any previous in-flight request.
    // WHY: Without this, if the user submits quickly twice, the first
    // (slower) response could arrive AFTER the second and overwrite it.
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create a fresh AbortController for this request
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);
    setRecipe(null);

    try {
      const response = await fetch('/api/recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: ingredientsText }),
        signal: controller.signal, // Attach the abort signal to this fetch
      });

      // WHY check controller.signal.aborted AFTER the await:
      //   If this request was cancelled by a newer one, the fetch
      //   will throw an AbortError (caught below). But in case it
      //   somehow resolved anyway, we bail early here to be safe.
      if (controller.signal.aborted) return;

      const data = await response.json();

      if (!response.ok) {
        // Server returned 4xx/5xx — use the error message from the server
        throw new Error(data.error || `Server error: ${response.status}`);
      }

      // Validate the JSON shape — this throws if something is wrong
      const parsed = parseRecipe(data.recipe);
      setRecipe(parsed);
      setServings(parsed.baseServings);
    } catch (err) {
      // WHY ignore AbortError:
      //   AbortError means WE cancelled this request on purpose (see above).
      //   It's not a real failure — the user submitted a new request.
      //   Showing an error message here would be confusing.
      if (err.name === 'AbortError') return;

      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      // Only clear loading if this is still the active request.
      // If aborted, we already returned early above, so this still runs —
      // but that's fine because the new request will immediately set it true again.
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }

  function handleStartOver() {
    // Clear recipe and error so the form appears again
    setRecipe(null);
    setError(null);
    setIsLoading(false);
    // Cancel any in-flight request when the user explicitly starts over
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }

  function handleRetry() {
    // Retry clears the error and goes back to the form
    // The user will re-enter ingredients and submit again
    setError(null);
    setRecipe(null);
  }

  return (
    <div className="app">
      {/* Hero banner */}
      <header className="app-header">
        <div className="header-inner">
          <span className="logo-icon">🥦</span>
          <div>
            <h1 className="app-title">Fridge to Recipe</h1>
            <p className="app-tagline">Turn what you have into something delicious</p>
          </div>
        </div>
      </header>

      <main className="app-main">
        {/* ─── Loading state ─────────────────────────── */}
        {isLoading && (
          <div className="loading-card" aria-live="polite" aria-busy="true">
            <div className="loading-spinner-large" aria-hidden="true" />
            <p className="loading-text">Cooking up a recipe for you…</p>
            <p className="loading-subtext">This usually takes 5–10 seconds</p>
          </div>
        )}

        {/* ─── Error state ───────────────────────────── */}
        {!isLoading && error && (
          <div className="error-card" role="alert">
            <span className="error-icon">⚠️</span>
            <h2 className="error-title">Something went wrong</h2>
            <p className="error-message">{error}</p>
            <button
              type="button"
              className="retry-btn"
              onClick={handleRetry}
              id="retry-btn"
            >
              🔁 Try Again
            </button>
          </div>
        )}

        {/* ─── Recipe view ───────────────────────────── */}
        {!isLoading && !error && recipe && (
          <RecipeView
            recipe={recipe}
            servings={servings}
            onServingsChange={setServings}
            onStartOver={handleStartOver}
          />
        )}

        {/* ─── Input form (default / start-over state) ─ */}
        {!isLoading && !error && !recipe && (
          <IngredientForm onSubmit={handleSubmit} isLoading={isLoading} />
        )}
      </main>

      <footer className="app-footer">
        <p>Powered by Gemini AI · No ingredients wasted 💚</p>
      </footer>
    </div>
  );
}
