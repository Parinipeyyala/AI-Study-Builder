
import React, { useState } from 'react';
import { Brain, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

export default function WeakTopicDetector() {
  const [results, setResults] = useState(() =>
    JSON.parse(localStorage.getItem('studybuilder-quiz-results') || '[]')
  );

  function refreshResults() {
    setResults(
      JSON.parse(localStorage.getItem('studybuilder-quiz-results') || '[]')
    );
  }

  const weakTopics = results.filter(result => {
    const score = Number(result.percentage ?? 0);
    return score < 60;
  });

  const strongTopics = results.filter(result => {
    const score = Number(result.percentage ?? 0);
    return score >= 60;
  });

  return (
    <section className="weak-topic-detector">
      <h2>
        <Brain size={23} /> Weak Topic Detector
      </h2>

      <p>Identify areas that need more practice using your quiz results.</p>

      <button onClick={refreshResults}>
        <RefreshCw size={16} /> Refresh Analysis
      </button>

      {results.length === 0 ? (
        <p>No quiz results found. Complete a quiz to see your analysis.</p>
      ) : (
        <>
          <div className="weak-topic-stats">
            <div>
              <h3>{results.length}</h3>
              <p>Total Quizzes</p>
            </div>

            <div>
              <h3>{weakTopics.length}</h3>
              <p>Needs Improvement</p>
            </div>

            <div>
              <h3>{strongTopics.length}</h3>
              <p>Good Performance</p>
            </div>
          </div>

          <h3>
            <AlertTriangle size={18} /> Topics to Revise
          </h3>

          {weakTopics.length === 0 ? (
            <p>Great work! No quiz scores below 60%.</p>
          ) : (
            weakTopics.map((result, index) => (
              <div className="weak-topic-card" key={result.id || index}>
                <strong>{result.subject || result.topic || `Quiz ${index + 1}`}</strong>
                <p>Score: {Number(result.percentage || 0)}%</p>
                <p>Suggestion: Revise the material and attempt another quiz.</p>
              </div>
            ))
          )}

          <h3>
            <CheckCircle size={18} /> Good Performance
          </h3>

          {strongTopics.map((result, index) => (
            <div className="strong-topic-card" key={result.id || index}>
              {result.subject || result.topic || `Quiz ${index + 1}`}
              {' — '}
              {Number(result.percentage || 0)}%
            </div>
          ))}
        </>
      )}
    </section>
  );
}
