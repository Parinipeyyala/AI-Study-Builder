
import React, { useEffect, useState } from 'react';
import { Brain, RotateCcw, BookOpen } from 'lucide-react';

export default function QuestionGenerator({ materialText, materialName }) {
  const [material, setMaterial] = useState('');
  const [markType, setMarkType] = useState('5');
  const [questions, setQuestions] = useState([]);

  // Automatically receive extracted PDF text.
  useEffect(() => {
    if (materialText) {
      setMaterial(materialText);
      setQuestions([]);
    }
  }, [materialText, materialName]);

  function generateQuestions() {
    const text = material.trim();

    if (!text) {
      setQuestions(['Please paste your study material first.']);
      return;
    }

    const sentences = text
      .replace(/--- Page \d+ ---/g, '')
      .split(/[.!?\n]+/)
      .map(sentence => sentence.trim())
      .filter(sentence => sentence.length > 15);

    if (sentences.length === 0) {
      setQuestions([
        'Please enter a few complete sentences from your notes.'
      ]);
      return;
    }

    const results = [];

    if (markType === '2') {
      sentences.slice(0, 8).forEach(sentence => {
        results.push(`Define or explain: ${sentence}`);
      });
    } else if (markType === '5') {
      sentences.slice(0, 6).forEach(sentence => {
        results.push(
          `Explain the following with suitable examples: ${sentence}`
        );
      });
    } else {
      sentences.slice(0, 5).forEach(sentence => {
        results.push(
          `Discuss in detail the concept, features, applications, and importance of: ${sentence}`
        );
      });
    }

    setQuestions(results);
  }

  function reset() {
    setMaterial('');
    setQuestions([]);
  }

  return (
    <section className="section question-generator" id="questions">
      <div className="section-heading">
        <div>
          <h2>
            <Brain size={23} /> Exam Question Generator
          </h2>
          <p>Prepare for exams using your own study material.</p>
        </div>
      </div>

      <div className="question-panel">
        {materialName && (
          <p className="summary-source">
            PDF loaded: <strong>{materialName}</strong>
          </p>
        )}

        <label htmlFor="question-material">
          Paste your textbook content or notes
        </label>

        <textarea
          id="question-material"
          rows={7}
          value={material}
          onChange={event => setMaterial(event.target.value)}
          placeholder="Your uploaded PDF text will appear here. You can also paste notes manually..."
        />

        <div className="question-controls">
          <label htmlFor="mark-type">Question type</label>

          <select
            id="mark-type"
            value={markType}
            onChange={event => setMarkType(event.target.value)}
          >
            <option value="2">2-mark questions</option>
            <option value="5">5-mark questions</option>
            <option value="10">10-mark questions</option>
          </select>

          <button type="button" onClick={generateQuestions}>
            <BookOpen size={17} /> Generate Questions
          </button>

          <button
            type="button"
            className="question-reset"
            onClick={reset}
          >
            <RotateCcw size={16} /> Reset
          </button>
        </div>

        {questions.length > 0 && (
          <div className="question-results">
            <h3>Practice Questions</h3>

            <ol>
              {questions.map((question, index) => (
                <li key={index}>{question}</li>
              ))}
            </ol>

            <p>
              Free demo mode: these are template-based practice
              questions, not AI-generated exam predictions.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
