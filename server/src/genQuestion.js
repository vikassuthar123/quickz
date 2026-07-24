import 'dotenv/config';
import { fallbackQuestions } from './fallbackQuestions.js';

const config = {
  port: Number(process.env.PORT) || 4000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  groqApiKey: process.env.GROQ_API_KEY || '',
  model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  questionTimeSec: Number(process.env.QUESTION_TIME_SEC) || 20,
  revealDelayMs: Number(process.env.REVEAL_DELAY_MS) || 6000
};

console.log("Checking Groq API Key on startup: ", config.groqApiKey ? " Key Found" : "❌ Key Missing (Check your .env file)");

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

function buildPrompt({ topic, difficulty, count }) {
  return `Generate ${count} original, non-repetitive multiple-choice coding quiz questions.

Topic focus: ${topic}
Difficulty: ${difficulty}

Rules:
- Questions should test real programming knowledge (syntax, output prediction, algorithms, data structures, complexity, debugging, language semantics, best practices) relevant to the topic.
- Include a short code snippet in "codeSnippet" for questions where reading code is the point (e.g. "what does this print?" / "what's the bug?"). Leave codeSnippet as an empty string for purely conceptual questions.
- Exactly 4 answer options per question, plausible distractors, only one correct answer.
- Keep each question self-contained and unambiguous with a single defensible correct answer.
- Vary the question style (output prediction, conceptual, "which is true", spot the bug, complexity analysis, etc).
- Keep code snippets short (under 8 lines).
- Do not repeat the same question idea twice.
- Match the requested difficulty: "easy" = fundamentals, "medium" = intermediate tricky details, "hard" = advanced/edge cases.

Respond with ONLY a single JSON object (no markdown fences, no commentary, no leading/trailing text) in exactly this shape:
{"questions":[{"question":"string","codeSnippet":"string (may be empty)","options":["string","string","string","string"],"correctIndex":0,"explanation":"string"}]}`;
}

function validateQuestion(q) {
  if (!q || typeof q.question !== 'string' || !q.question.trim()) return false;
  if (!Array.isArray(q.options) || q.options.length !== 4) return false;
  if (q.options.some((o) => typeof o !== 'string' || !o.trim())) return false;
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) return false;
  if (typeof q.explanation !== 'string' || !q.explanation.trim()) return false;
  return true;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fillFromFallback(existing, count, topic, difficulty) {
  const needed = count - existing.length;
  if (needed <= 0) return existing.slice(0, count);
  const pool = shuffle(fallbackQuestions).slice(0, needed).map((q) => ({
    question: q.question,
    codeSnippet: q.codeSnippet || '',
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    topic,
    difficulty
  }));
  return [...existing, ...pool];
}

function extractJson(content) {
  try {
    return JSON.parse(content);
  } catch {
    const cleaned = content.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  }
}

export async function generateQuestions({ topic, difficulty, count }) {
  if (!config.groqApiKey) {
    console.warn(' GROQ_API_KEY is missing! Using fallback questions.');
    return fillFromFallback([], count, topic, difficulty);
  }

  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.groqApiKey}`
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.8,
        max_tokens: 4096,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'You are a quiz question generator. You always respond with a single strict JSON object and nothing else — no markdown, no commentary.'
          },
          { role: 'user', content: buildPrompt({ topic, difficulty, count }) }
        ]
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Groq API error ${response.status}: ${text.slice(0, 300)}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('Received empty content from Groq');

    const parsed = extractJson(content);
    const rawQuestions = parsed?.questions;

    if (!Array.isArray(rawQuestions)) throw new Error('Response JSON did not contain a valid questions array');

    const valid = rawQuestions
      .filter(validateQuestion)
      .slice(0, count)
      .map((q) => ({
        question: q.question.trim(),
        codeSnippet: (q.codeSnippet || '').trim(),
        options: q.options.map((o) => o.trim()),
        correctIndex: q.correctIndex,
        explanation: q.explanation.trim(),
        topic,
        difficulty
      }));

    if (valid.length < count) {
      console.warn(`Groq only generated ${valid.length} valid questions. Filling the rest with fallbacks.`);
      return fillFromFallback(valid, count, topic, difficulty);
    }

    return valid;
  } catch (err) {
    console.error(' AI Generation Error:', err.message);
    return fillFromFallback([], count, topic, difficulty);
  }
}