// src/components/StepChecklist.jsx
// -------------------------------------------------------
// Renders cooking steps as a checkable list.
// Checked steps get a strikethrough so the user knows
// what they've already done.
//
// WHY local state here and not in App:
//   Checked steps are UI-only, ephemeral — they don't need
//   to travel outside this component or survive a re-render
//   of App. Keeping them local follows the "lift state only
//   as high as needed" principle.
// -------------------------------------------------------

import { useState } from 'react';

export default function StepChecklist({ steps }) {
  const [checked, setChecked] = useState(new Set());

  function toggleStep(id) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  const completedCount = checked.size;
  const totalCount = steps.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="step-checklist">
      {/* Progress bar — gives a satisfying visual sense of completion */}
      <div className="progress-bar-wrap">
        <div
          className="progress-bar-fill"
          style={{ width: `${progressPercent}%` }}
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={totalCount}
          aria-label={`${completedCount} of ${totalCount} steps completed`}
        />
      </div>
      <p className="progress-label">
        {completedCount === totalCount && totalCount > 0
          ? '🎉 All done! Enjoy your meal!'
          : `${completedCount} / ${totalCount} steps done`}
      </p>

      <ol className="steps-list">
        {steps.map((step) => {
          const isDone = checked.has(step.id);
          return (
            <li
              key={step.id}
              className={`step-item ${isDone ? 'step-done' : ''}`}
              onClick={() => toggleStep(step.id)}
              role="checkbox"
              aria-checked={isDone}
              tabIndex={0}
              onKeyDown={(e) => e.key === ' ' || e.key === 'Enter' ? toggleStep(step.id) : null}
            >
              <span className="step-checkbox" aria-hidden="true">
                {isDone ? '✓' : step.id}
              </span>
              <span className="step-text">{step.instruction}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
