import React, { useEffect, useState } from 'react';
import { Brain, CheckCircle, RotateCcw } from 'lucide-react';

function createDemoQuestions(text) {
  const sentences = text
    .replace(/--- Page \d+ ---/g, '')
    .replace(/\s+/g, ' ')
    .split(/[.!?]+/)
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.length > 25);

  if (sentences.length < 2) return [];

  const selected = sentences.slice(0, 5);

  return selected.map((sentence, index) => {
    const distractors = sentences
      .filter((_, sentenceIndex) => sentenceIndex !== index)
      .slice(0, 3);

    const options = [sentence, ...distractors]
      .sort(() => Math.random() - 0.5);

    return {
      question: 'Which statement is supported by your study material?',
      options,
      correctAnswer: options.indexOf(sentence),
      explanation: sentence
    };
  });
}

export default function MCQQuiz({ materialText, materialName }) {
  const [material, setMaterial] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Automatically load extracted PDF text.
  useEffect(() => {
    if (materialText && materialText.trim()) {
      setMaterial(materialText);
      setQuestions([]);
      setAnswers({});
      setSubmitted(false);
      setError('');
      setNotice(
        `Study material loaded: ${materialName || 'Uploaded PDF'}`
      );
    }
  }, [materialText, materialName]);

  function createQuiz(event) {
    event.preventDefault();

    setError('');
    setNotice('');
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);

    if (!material.trim()) {
      setError('Please upload a PDF or paste your study material first.');
      return;
    }

    const generatedQuestions = createDemoQuestions(material);

    if (generatedQuestions.length === 0) {
      setError(
        'Not enough readable sentences. Please provide more study material.'
      );
      return;
    }

    setQuestions(generatedQuestions);
    setNotice(
      `${generatedQuestions.length} demo questions generated successfully!`
    );
  }

  const score = questions.reduce(
    (total, question, index) =>
      total +
      (answers[index] === question.correctAnswer ? 1 : 0),
    0
  );

  function submitQuiz() {
    if (Object.keys(answers).length !== questions.length) {
      setError('Please answer every question before submitting.');
      return;
    }

    setSubmitted(true);
    setError('');

    const result = {
      date: new Date().toISOString(),
      score,
      total: questions.length,
      percentage: Math.round((score / questions.length) * 100)
    };

    try {
      const previousResults = JSON.parse(
        localStorage.getItem('studybuilder-quiz-results') || '[]'
      );

      localStorage.setItem(
        'studybuilder-quiz-results',
        JSON.stringify([...previousResults, result])
      );
    } catch {
      setNotice('Quiz completed, but the result could not be saved.');
    }
  }

  function restartQuiz() {
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    setError('');
    setNotice('');
  }

  return (
    <section className="section" id="mcq-quiz">
      <div className="section-heading">
        <div>
          <h2>MCQ Practice Quiz</h2>
          <p>Test your knowledge and check your score.</p>
        </div>
      </div>

      <form onSubmit={createQuiz} style={panelStyle}>
        <label htmlFor="quiz-material">
          <strong>Paste your study material</strong>
        </label>

        {materialName && (
          <p style={{ color: '#6956e8', fontSize: 13 }}>
            PDF connected: {materialName}
          </p>
        )}

        <textarea
          id="quiz-material"
          value={material}
          onChange={event => setMaterial(event.target.value)}
          placeholder="Paste your notes or upload a PDF..."
          rows={6}
          style={{
            ...inputStyle,
            display: 'block',
            width: '100%',
            boxSizing: 'border-box',
            marginTop: 10
          }}
        />

        <button type="submit" style={buttonStyle}>
          <Brain size={17} /> Generate MCQs
        </button>
      </form>

      {notice && (
        <p style={{ color: '#5141c5' }}>{notice}</p>
      )}

      {error && (
        <p style={{ color: '#c0394b' }}>{error}</p>
      )}

      {questions.length > 0 && (
        <div style={{ ...panelStyle, marginTop: 20 }}>
          {submitted && (
            <div style={{
              padding: 16,
              background: '#f0edff',
              borderRadius: 12,
              marginBottom: 20
            }}>
              <h3>Your score: {score} / {questions.length}</h3>
              <p>
                {Math.round((score / questions.length) * 100)}% correct
              </p>
            </div>
          )}

          {questions.map((question, index) => (
            <div
              key={index}
              style={{
                padding: '16px 0',
                borderBottom: '1px solid #eeedf5'
              }}
            >
              <strong>{index + 1}. {question.question}</strong>

              <div style={{
                display: 'grid',
                gap: 9,
                marginTop: 12
              }}>
                {question.options.map((option, optionIndex) => {
                  const isCorrect =
                    optionIndex === question.correctAnswer;

                  const isSelected =
                    answers[index] === optionIndex;

                  return (
                    <label
                      key={optionIndex}
                      style={{
                        display: 'flex',
                        gap: 9,
                        alignItems: 'flex-start',
                        padding: 11,
                        borderRadius: 9,
                        border: '1px solid #e5e2f0',
                        background: submitted && isCorrect
                          ? '#e8f8ed'
                          : submitted && isSelected
                            ? '#fff0f0'
                            : '#fff',
                        cursor: submitted ? 'default' : 'pointer'
                      }}
                    >
                      <input
                        type="radio"
                        name={`question-${index}`}
                        checked={isSelected}
                        disabled={submitted}
                        onChange={() =>
                          setAnswers(previous => ({
                            ...previous,
                            [index]: optionIndex
                          }))
                        }
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>

              {submitted && (
                <p style={{
                  fontSize: 13,
                  lineHeight: 1.7,
                  color: '#55536b'
                }}>
                  <CheckCircle size={15} />{' '}
                  <strong>Correct answer:</strong>{' '}
                  {question.explanation}
                </p>
              )}
            </div>
          ))}

          {!submitted ? (
            <button
              type="button"
              onClick={submitQuiz}
              disabled={Object.keys(answers).length !== questions.length}
              style={{
                ...buttonStyle,
                opacity:
                  Object.keys(answers).length !== questions.length
                    ? 0.5
                    : 1
              }}
            >
              Submit Quiz
            </button>
          ) : (
            <button
              type="button"
              onClick={restartQuiz}
              style={buttonStyle}
            >
              <RotateCcw size={16} /> Create Another Quiz
            </button>
          )}

          {!submitted && (
            <p style={{ color: '#89879b', fontSize: 12 }}>
              Answer every question before submitting.
            </p>
          )}
        </div>
      )}

      <p style={{ color: '#89879b', fontSize: 12 }}>
        Free demo mode: questions are created using simple text rules.
        Completed scores are saved in your browser.
      </p>
    </section>
  );
}

const panelStyle = {
  background: '#fff',
  border: '1px solid #eeedf5',
  borderRadius: 16,
  padding: 22
};

const inputStyle = {
  padding: 13,
  border: '1px solid #e5e2f0',
  borderRadius: 10,
  font: 'inherit',
  lineHeight: 1.7
};

const buttonStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  marginTop: 16,
  padding: '12px 16px',
  background: '#6956e8',
  color: '#fff',
  border: 0,
  borderRadius: 10,
  cursor: 'pointer'
};