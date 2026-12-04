
import React, { useMemo } from 'react';
import {
  FileText,
  Type,
  AlignLeft,
  Clock,
  BarChart3
} from 'lucide-react';

export default function MaterialAnalyzer({
  materialText = '',
  materialName = ''
}) {
  const analysis = useMemo(() => {
    const text = materialText.trim();

    if (!text) return null;

    const words = text.match(/\b[\w'-]+\b/g) || [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    const paragraphs = text.split(/\n+/).filter(p => p.trim());

    const frequency = {};

    words.forEach(word => {
      const cleaned = word.toLowerCase();

      if (cleaned.length > 2) {
        frequency[cleaned] = (frequency[cleaned] || 0) + 1;
      }
    });

    const commonWords = Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const readingTime = Math.ceil(words.length / 200);
    const averageWords = sentences.length
      ? (words.length / sentences.length).toFixed(1)
      : 0;

    return {
      wordCount: words.length,
      characterCount: text.length,
      characterNoSpaces: text.replace(/\s/g, '').length,
      sentenceCount: sentences.length,
      paragraphCount: paragraphs.length,
      readingTime,
      averageWords,
      commonWords
    };
  }, [materialText]);

  const cardStyle = {
    background: '#f8f6ff',
    padding: '18px',
    borderRadius: '12px',
    border: '1px solid #eee8ff'
  };

  if (!analysis) {
    return (
      <div style={{
        background: '#fff',
        padding: '24px',
        borderRadius: '15px',
        marginTop: '20px',
        color: '#777'
      }}>
        <h2>Material Analyzer</h2>
        <p>Upload a PDF to analyze its content.</p>
      </div>
    );
  }

  return (
    <div style={{
      background: '#fff',
      padding: '24px',
      borderRadius: '16px',
      marginTop: '20px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
      color: '#29243d'
    }}>
      <h2 style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <BarChart3 color="#7655d8" />
        Study Material Analyzer
      </h2>

      <p style={{ color: '#888' }}>
        {materialName || 'Uploaded Study Material'}
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '12px',
        marginTop: '20px'
      }}>
        <div style={cardStyle}>
          <FileText color="#7655d8" />
          <h2>{analysis.wordCount}</h2>
          <p>Total Words</p>
        </div>

        <div style={cardStyle}>
          <Type color="#2196a6" />
          <h2>{analysis.characterCount}</h2>
          <p>Characters</p>
        </div>

        <div style={cardStyle}>
          <AlignLeft color="#e39a35" />
          <h2>{analysis.sentenceCount}</h2>
          <p>Sentences</p>
        </div>

        <div style={cardStyle}>
          <Clock color="#36a36d" />
          <h2>{analysis.readingTime} min</h2>
          <p>Reading Time</p>
        </div>
      </div>

      <h3 style={{ marginTop: '25px' }}>Content Details</h3>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px'
      }}>
        <p>Paragraphs: <strong>{analysis.paragraphCount}</strong></p>
        <p>Characters without spaces: <strong>{analysis.characterNoSpaces}</strong></p>
        <p>Average words per sentence: <strong>{analysis.averageWords}</strong></p>
      </div>

      <h3 style={{ marginTop: '20px' }}>Most Frequently Used Words</h3>

      {analysis.commonWords.length === 0 ? (
        <p>No frequent words found.</p>
      ) : (
        analysis.commonWords.map(([word, count]) => (
          <div key={word} style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f8f6ff',
            padding: '10px 13px',
            borderRadius: '8px',
            marginBottom: '8px'
          }}>
            <strong>{word}</strong>
            <span style={{ color: '#7655d8' }}>
              {count} times
            </span>
          </div>
        ))
      )}

      <p style={{
        color: '#999',
        fontSize: '12px',
        marginTop: '18px'
      }}>
        Reading time is estimated using 200 words per minute.
      </p>
    </div>
  );
}
