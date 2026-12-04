
import React, { useEffect, useState } from 'react';
import { FileText, Sparkles, Copy, RotateCcw } from 'lucide-react';

function makeSummary(text, mode) {
  const cleaned = text.replace(/\s+/g, ' ').trim();

  if (!cleaned) return '';

  const sentences =
    cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [cleaned];

  if (mode === 'quick') {
    return sentences.slice(0, 3).join(' ').trim();
  }

  if (mode === 'detailed') {
    return sentences.slice(0, 10).join(' ').trim();
  }

  const keywords = [
    'definition', 'important', 'because', 'therefore',
    'advantages', 'disadvantages', 'example', 'types',
    'process', 'method', 'characteristics', 'applications',
    'conclusion', 'features', 'principle'
  ];

  return sentences
    .map((sentence, index) => ({
      sentence: sentence.trim(),
      index,
      score: keywords.reduce(
        (total, keyword) =>
          total +
          (sentence.toLowerCase().includes(keyword) ? 1 : 0),
        0
      )
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 7)
    .sort((a, b) => a.index - b.index)
    .map(item => item.sentence)
    .join(' ');
}

export default function SummaryGenerator({ materialText, materialName }) {
  const [text, setText] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [mode, setMode] = useState('quick');
  const [summary, setSummary] = useState('');
  const [message, setMessage] = useState('');

  // Receive text extracted by PDFReader.
  useEffect(() => {
    if (materialText) {
      setText(materialText);
      setSourceName(materialName || 'Uploaded PDF');
      setSummary('');
      setMessage(
        'PDF text loaded! Choose a summary type and generate your summary.'
      );
    }
  }, [materialText, materialName]);

  function generateSummary() {
    if (!text.trim()) {
      setMessage('Please paste your study material first.');
      setSummary('');
      return;
    }
    
function makeSummary(text, mode) {
  const cleaned = text
    .replace(/--- Page \d+ ---/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';

  const sentences =
    cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [cleaned];

  if (mode === 'quick') {
    return sentences.slice(0, 3).join(' ').trim();
  }

  if (mode === 'detailed') {
    return sentences.slice(0, 10).join(' ').trim();
  }

  const keywords = [
    'definition',
    'defined as',
    'important',
    'advantages',
    'disadvantages',
    'example',
    'types',
    'classification',
    'characteristics',
    'applications',
    'features',
    'principle',
    'process',
    'method',
    'steps',
    'conclusion',
    'difference',
    'compared to'
  ];

  const rankedSentences = sentences
    .map((sentence, index) => {
      const lower = sentence.toLowerCase();

      const score = keywords.reduce(
        (total, keyword) =>
          total + (lower.includes(keyword) ? 1 : 0),
        0
      );

      return {
        sentence: sentence.trim(),
        index,
        score
      };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 7)
    .sort((a, b) => a.index - b.index);

  return rankedSentences
    .map(item => `• ${item.sentence}`)
    .join('\n\n');
}

    setMessage('Your summary is ready!');
  }

  async function copySummary() {
    if (!summary) return;

    try {
      await navigator.clipboard.writeText(summary);
      setMessage('Summary copied successfully!');
    } catch {
      setMessage(
        'Copy is unavailable. Please select and copy the text manually.'
      );
    }
  }

  function resetSummary() {
    setText('');
    setSourceName('');
    setSummary('');
    setMessage('');
  }

  return (
    <section className="section summary-generator" id="summaries">
      <div className="section-heading">
        <div>
          <h2>
            <FileText size={23} /> Smart Summary Generator
          </h2>
          <p>Turn your study material into concise revision notes.</p>
        </div>
      </div>

      <div className="summary-panel">
        <label htmlFor="study-text">
          Paste your PDF text or study notes
        </label>

        {sourceName && (
          <p className="summary-source">
            Material selected: <strong>{sourceName}</strong>
          </p>
        )}

        <textarea
          id="study-text"
          value={text}
          onChange={event => setText(event.target.value)}
          placeholder="Paste the text extracted from your PDF here..."
          rows={8}
        />

        <div className="summary-controls">
          <label htmlFor="summary-mode">Summary type</label>

          <select
            id="summary-mode"
            value={mode}
            onChange={event => setMode(event.target.value)}
          >
            <option value="quick">Quick summary</option>
            <option value="detailed">Detailed summary</option>
            <option value="exam">Exam revision points</option>
          </select>

          <button type="button" onClick={generateSummary}>
            <Sparkles size={17} /> Generate Summary
          </button>

          <button
            type="button"
            className="summary-reset"
            onClick={resetSummary}
          >
            <RotateCcw size={16} /> Reset
          </button>
        </div>

        {message && <p role="status">{message}</p>}

        {summary && (
          <div className="summary-result">
            <div className="summary-result-heading">
              <h3>Your Summary</h3>
              <button type="button" onClick={copySummary}>
                <Copy size={16} /> Copy
              </button>
            </div>

            <p className="summary-output">{summary}</p>

            <small>
              {summary.split(/\s+/).filter(Boolean).length} words
            </small>
          </div>
        )}

        <p className="summary-demo-note">
          Free demo mode: summaries are generated locally using simple
          text-selection rules, not a live AI model.
        </p>
      </div>
    </section>
  );
}
