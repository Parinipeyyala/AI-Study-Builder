
import React, { useState } from 'react';
import { MessageCircle, Send, BookOpen } from 'lucide-react';

export default function PDFQuestionAnswer({ materialText = '', materialName = '' }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [history, setHistory] = useState([]);

  function findAnswer() {
    if (!question.trim()) {
      setAnswer('Please enter a question.');
      return;
    }

    if (!materialText.trim()) {
      setAnswer('Please upload a PDF first.');
      return;
    }

    const stopWords = new Set([
      'what', 'which', 'where', 'when', 'why', 'how', 'who',
      'the', 'is', 'are', 'was', 'were', 'a', 'an', 'and',
      'or', 'of', 'in', 'on', 'to', 'for', 'with', 'does',
      'do', 'can', 'could', 'explain', 'define', 'describe'
    ]);

    const keywords = question
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.has(word));

    const sentences = materialText
      .replace(/--- Page \d+ ---/g, ' ')
      .split(/[.!?]\s+/)
      .filter(sentence => sentence.trim().length > 20);

    const ranked = sentences.map(sentence => {
      const lower = sentence.toLowerCase();
      const score = keywords.reduce(
        (total, word) => total + (lower.includes(word) ? 1 : 0),
        0
      );

      return { sentence, score };
    });

    const matches = ranked
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    const response = matches.length
      ? matches.map(item => item.sentence.trim()).join('. ') + '.'
      : 'I could not find a matching answer in your PDF. Try using different keywords from your study material.';

    setAnswer(response);

    setHistory(previous => [
      { question: question.trim(), answer: response },
      ...previous
    ]);

    setQuestion('');
  }

  return (
    <section className="pdf-question-answer">
      <h2><MessageCircle size={23} /> Ask Questions from PDF</h2>

      <p>Ask questions and find relevant information in your uploaded material.</p>

      {materialName && (
        <p><BookOpen size={16} /> Material: {materialName}</p>
      )}

      {!materialText && (
        <p>Upload a PDF using the PDF Reader to get started.</p>
      )}

      <div className="pdf-question-input">
        <input
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') findAnswer();
          }}
          placeholder="Ask something about your PDF..."
        />

        <button onClick={findAnswer}>
          <Send size={16} /> Ask
        </button>
      </div>

      {answer && (
        <div className="pdf-answer">
          <h3>Answer</h3>
          <p>{answer}</p>
          <small>Answers are matched from your PDF text using local keyword search.</small>
        </div>
      )}

      {history.length > 0 && (
        <div className="pdf-question-history">
          <h3>Previous Questions</h3>

          {history.map((item, index) => (
            <div key={index}>
              <strong>Q: {item.question}</strong>
              <p>{item.answer}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
