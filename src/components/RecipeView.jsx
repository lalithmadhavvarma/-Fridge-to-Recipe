// src/components/RecipeView.jsx
// -------------------------------------------------------
// Renders the full parsed recipe.
// Composes ServingsControl, IngredientSwaps, and StepChecklist.
// Also provides a "Start Over" button to clear the recipe
// and return to the ingredient input form.
// -------------------------------------------------------

import ServingsControl from './ServingsControl';
import IngredientSwaps from './IngredientSwaps';
import StepChecklist from './StepChecklist';

export default function RecipeView({ recipe, servings, onServingsChange, onStartOver }) {
  return (
    <div className="recipe-view">
      {/* Recipe title */}
      <div className="recipe-header">
        <span className="recipe-emoji">🍽️</span>
        <h1 className="recipe-title">{recipe.title}</h1>
      </div>

      {/* Servings scaler */}
      <ServingsControl
        servings={servings}
        baseServings={recipe.baseServings}
        onChange={onServingsChange}
      />

      {/* Ingredients section */}
      <section className="recipe-section" aria-labelledby="ingredients-heading">
        <h2 id="ingredients-heading" className="section-heading">
          🧂 Ingredients
        </h2>
        <IngredientSwaps
          ingredients={recipe.ingredients}
          servings={servings}
          baseServings={recipe.baseServings}
        />
      </section>

      {/* Steps section */}
      <section className="recipe-section" aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="section-heading">
          👨‍🍳 How to Make It
        </h2>
        <StepChecklist steps={recipe.steps} />
      </section>

      {/* Start over — goes back to the form */}
      <button
        type="button"
        className="start-over-btn"
        onClick={onStartOver}
        id="start-over-btn"
      >
        🔄 Try Different Ingredients
      </button>
    </div>
  );
}
