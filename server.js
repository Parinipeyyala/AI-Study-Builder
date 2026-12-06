
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '100kb' }));

// OpenAI is optional so the backend can run in demo mode.
const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// Backend health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'AI Study Builder backend is running'
  });
});

// Generate exam questions
app.post('/api/questions', async (req, res) => {
  if (!client) {
    return res.status(503).json({
      error: 'AI features are unavailable in demo mode.'
    });
  }

  try {
    const { material, markType, count } = req.body;

    if (typeof material !== 'string' || !material.trim()) {
      return res.status(400).json({
        error: 'Please provide study material.'
      });
    }

    const marks = [2, 5, 10].includes(Number(markType))
      ? Number(markType)
      : 5;

    const questionCount = Math.min(
      10,
      Math.max(1, Number(count) || 5)
    );

    const response = await client.responses.create({
      model: 'gpt-5.5',
      instructions: `
        You are an exam question generator for college students.
        Generate questions based only on the supplied study material.
        Create questions appropriate for the requested mark value.
        Number each question clearly.
        Do not invent facts or answers not supported by the material.
        If the material is insufficient, say so.
        Return readable plain text.
      `,
      input: `
        Generate ${questionCount} exam questions worth ${marks} marks each.

        Study material:
        ${material.slice(0, 15000)}
      `
    });

    res.json({ questions: response.output_text });
  } catch (error) {
    console.error('Question generator error:', error.message);

    res.status(500).json({
      error: 'Could not generate questions. Check your API settings.'
    });
  }
});

// AI Tutor
app.post('/api/tutor', async (req, res) => {
  if (!client) {
    return res.status(503).json({
      error: 'AI features are unavailable in demo mode.'
    });
  }

  try {
    const messages = req.body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Please enter a question.'
      });
    }

    const conversation = messages
      .filter(m =>
        ['user', 'assistant'].includes(m.role) &&
        typeof m.content === 'string'
      )
      .slice(-10)
      .map(m => ({
        role: m.role,
        content: m.content.slice(0, 4000)
      }));

    if (
      conversation.length === 0 ||
      conversation[conversation.length - 1].role !== 'user'
    ) {
      return res.status(400).json({
        error: 'Please send a valid question.'
      });
    }

    const response = await client.responses.create({
      model: 'gpt-5.5',
      instructions: `
        You are the AI Study Buddy inside AI Study Builder.
        Help college students learn computer science and other subjects.
        Explain difficult concepts in simple language.
        Use examples, definitions, key points and step-by-step explanations.
        When requested, structure answers for 2-mark, 5-mark or 10-mark exams.
        Be honest if you are unsure about an answer.
        Do not claim to have read uploaded material unless it is provided.
      `,
      input: conversation
    });

    res.json({ answer: response.output_text });
  } catch (error) {
    console.error('Tutor API error:', error.message);

    res.status(500).json({
      error: 'Could not get a tutor response. Check your API settings.'
    });
  }
});

// Generate MCQ quiz
app.post('/api/quiz', async (req, res) => {
  if (!client) {
    return res.status(503).json({
      error: 'AI features are unavailable in demo mode.'
    });
  }

  try {
    const { material, count } = req.body;

    if (typeof material !== 'string' || !material.trim()) {
      return res.status(400).json({
        error: 'Please provide study material.'
      });
    }

    const numberOfQuestions = Math.min(
      10,
      Math.max(1, Number(count) || 5)
    );

    const response = await client.responses.create({
      model: 'gpt-5.5',
      instructions: `
        Create multiple-choice questions using only the supplied
        study material. Return ONLY valid JSON, with this structure:
        {
          "questions": [
            {
              "question": "Question text",
              "options": ["Option A", "Option B", "Option C", "Option D"],
              "correctAnswer": 0,
              "explanation": "Why this answer is correct"
            }
          ]
        }
        correctAnswer must be the zero-based index of the correct option.
        Provide exactly four options per question.
        Do not use markdown fences or text outside the JSON.
      `,
      input: `
        Create ${numberOfQuestions} multiple-choice questions
        from this material:

        ${material.slice(0, 12000)}
      `
    });

    const result = JSON.parse(response.output_text);

    if (
      !Array.isArray(result.questions) ||
      result.questions.length === 0 ||
      result.questions.some(q =>
        typeof q.question !== 'string' ||
        !Array.isArray(q.options) ||
        q.options.length !== 4 ||
        !Number.isInteger(q.correctAnswer) ||
        q.correctAnswer < 0 ||
        q.correctAnswer > 3 ||
        typeof q.explanation !== 'string'
      )
    ) {
      throw new Error('The AI returned an invalid quiz format.');
    }

    res.json({ questions: result.questions });
  } catch (error) {
    console.error('Quiz API error:', error.message);

    res.status(500).json({
      error: 'Could not create the quiz. Check the backend terminal.'
    });
  }
});

// Serve the React frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, 'dist')));

// Handle React routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Start backend
app.listen(PORT, () => {
  console.log(`AI Study Builder running on port ${PORT}`);
});
