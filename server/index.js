// server/index.js
// ---------------------------------
// Express backend — calls Groq API (ultra-fast, free tier)
// Groq uses the OpenAI-compatible chat completions format.
// The API key lives only here — NEVER sent to the browser.
// ---------------------------------

import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ─── Groq API call ─────────────────────────────────────────────────────────
async function callGroq(ingredients) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not set in your .env file');
  }

  const systemPrompt = `You are a recipe generator. You MUST respond with ONLY valid JSON — no markdown fences, no explanation, no extra text.

The JSON must match this exact structure:
{
  "title": "string",
  "baseServings": 2,
  "ingredients": [
    { "name": "string", "quantity": "string", "swap": "string or null" }
  ],
  "steps": [
    { "id": 1, "instruction": "string" }
  ]
}

Rules:
- baseServings must be a positive integer
- Every ingredient needs name (string), quantity (string), swap (string or null)
- Every step needs id (number starting at 1) and instruction (string)
- Suggest a realistic swap for at least 2-3 ingredients, use null otherwise
- Respond with ONLY the JSON object, absolutely nothing else`;

  const userMessage = `Create a recipe using these ingredients: ${ingredients}

Respond with ONLY valid JSON matching the schema. No markdown, no explanation.`;

  const body = {
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature: 0.7,
    max_tokens: 1500,
    // Ask Groq to return JSON — helps enforce clean output
    response_format: { type: 'json_object' },
  };

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    const errorJson = await response.json().catch(() => null);
    const status = response.status;

    if (status === 429) {
      throw new Error('⏳ Rate limit reached. Please wait a moment and try again.');
    }
    if (status === 401) {
      throw new Error('❌ Invalid Groq API key. Please check your GROQ_API_KEY in .env');
    }
    throw new Error(`⚠️ Groq API error (${status}). Please try again.`);
  }

  const data = await response.json();
  const rawText = data?.choices?.[0]?.message?.content;

  if (!rawText) {
    throw new Error('Groq returned an empty response. Please try again.');
  }

  return rawText;
}

// ─── Main route ─────────────────────────────────────────────────────────────
app.post('/api/recipe', async (req, res) => {
  const { ingredients } = req.body;

  // Validate input before spending an API call
  if (!ingredients || typeof ingredients !== 'string' || ingredients.trim().length === 0) {
    return res.status(400).json({ error: 'Please provide a non-empty ingredients list.' });
  }

  try {
    let rawText = await callGroq(ingredients.trim());

    // Strip markdown fences just in case
    rawText = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();

    let recipe;
    try {
      recipe = JSON.parse(rawText);
    } catch {
      console.error('Groq returned invalid JSON:', rawText);
      return res.status(500).json({
        error: 'The AI returned an unexpected format. Please try again.',
      });
    }

    return res.status(200).json({ recipe });
  } catch (err) {
    console.error('Server error:', err.message);
    return res.status(500).json({ error: err.message || 'Something went wrong. Please try again.' });
  }
});

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok', provider: 'groq' }));

app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
  console.log(`   Using Groq (llama-3.3-70b-versatile)`);
  console.log(`   POST /api/recipe is ready`);
});
