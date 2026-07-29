# Fridge to Recipe 🥦

Turn whatever's in your fridge into a delicious recipe — powered by Google Gemini AI.

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Add your API key
```bash
cp .env.example .env
# Then open .env and replace "your_gemini_api_key_here" with your actual key
```

Get a free Gemini API key at → https://aistudio.google.com/apikey

### 3. Run the app (frontend + backend together)
```bash
npm run dev
```

This starts:
- **Backend** at http://localhost:3001
- **Frontend** at http://localhost:5173

Open **http://localhost:5173** in your browser.

---

## Project Structure

```
fridge-to-recipe/
├── server/
│   └── index.js          # Express backend — calls Gemini, keeps API key server-side
├── src/
│   ├── App.jsx            # All top-level state + data flow
│   ├── components/
│   │   ├── IngredientForm.jsx   # Text input + quick-add chips
│   │   ├── RecipeView.jsx       # Renders the full recipe
│   │   ├── StepChecklist.jsx    # Checkable steps with progress bar
│   │   ├── ServingsControl.jsx  # +/- to scale servings
│   │   └── IngredientSwaps.jsx  # Toggle ingredient substitutions
│   ├── lib/
│   │   └── parseRecipe.js       # Schema validation + quantity scaler
│   └── App.css            # All styles
├── .env.example
├── vite.config.js
└── package.json
```

---

## Running backend separately
```bash
npm run server      # starts only the Express server on :3001
npm run client      # starts only Vite on :5173
```

---

## AI Usage Note

- **Gemini 2.0 Flash** is used for recipe generation via Google's Generative Language API.
- Antigravity (AI coding assistant) was used to scaffold the full project structure, React components, Express server, and CSS design system.
- The structured JSON prompt and schema validation logic was designed to be robust against common LLM output variations.

---

## Known Limitations

- **Quantity scaling** works for simple numeric quantities (e.g., "2 cups", "1/2 tsp"). Descriptive quantities like "a pinch" or "handful" are left unchanged.
- **LLM variability**: Occasionally the model may return slightly different JSON shapes. The `parseRecipe.js` validator catches these and shows a Retry prompt.
- **No recipe history**: Each generation is stateless — refreshing the page clears the recipe.
- **English only**: The prompts and UI are in English only.

---

## Time Spent

Approximately **2–3 hours** total:
- Backend setup & Gemini integration: ~30 min
- Schema parsing & validation: ~30 min
- React components & state management: ~60 min
- CSS design & mobile responsiveness: ~30 min
- README & code comments: ~20 min
