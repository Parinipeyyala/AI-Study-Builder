
import React, { useMemo, useState } from 'react';
import { Search, FileText, BookOpen, X } from 'lucide-react';

export default function SmartSearch({ materialText = '', materialName = '' }) {
  const [query, setQuery] = useState('');
  const [notes, setNotes] = useState([]);

  React.useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('studybuilder-organized-notes') || '[]'
      );
      setNotes(Array.isArray(saved) ? saved : []);
    } catch {
      setNotes([]);
    }
  }, []);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];

    const matches = [];

    // Search extracted PDF material
    if (materialText) {
      const sentences = materialText
        .split(/(?<=[.!?])\s+|\n+/)
        .filter(sentence => sentence.toLowerCase().includes(term));

      sentences.forEach((sentence, index) => {
        matches.push({
          id: `pdf-${index}`,
          source: materialName || 'Uploaded PDF',
          title: 'PDF Material',
          content: sentence.trim()
        });
      });
    }

    // Search saved notes
    notes.forEach((note, index) => {
      const content = `${note.subject || ''} ${note.topic || ''} ${note.content || ''}`;

      if (content.toLowerCase().includes(term)) {
        matches.push({
          id: `note-${note.id || index}`,
          source: note.subject || 'Saved Notes',
          title: note.topic || 'Study Note',
          content: note.content || `${note.subject || ''} ${note.topic || ''}`
        });
      }
    });

    return matches;
  }, [query, materialText, materialName, notes]);

  const highlightText = (text) => {
    const term = query.trim();
    if (!term) return text;

    const parts = text.split(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));

    return parts.map((part, index) =>
      part.toLowerCase() === term.toLowerCase() ? (
        <mark key={index} style={{
          background: '#fff0a8',
          padding: '2px',
          borderRadius: '3px'
        }}>
          {part}
        </mark>
      ) : part
    );
  };

  const styles = {
    card: {
      background: '#fff',
      padding: '24px',
      borderRadius: '16px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
      marginTop: '20px',
      color: '#29243d'
    },
    input: {
      width: '100%',
      padding: '13px 15px',
      border: '1px solid #ddd5f2',
      borderRadius: '10px',
      fontSize: '15px',
      outline: 'none',
      boxSizing: 'border-box'
    },
    result: {
      background: '#f8f6ff',
      border: '1px solid #eee9fb',
      borderRadius: '10px',
      padding: '15px',
      marginTop: '12px'
    }
  };

  return (
    <div style={styles.card}>
      <h2 style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <Search color="#7655d8" />
        Smart Study Search
      </h2>

      <p style={{ color: '#777' }}>
        Search across your uploaded PDF material and saved notes.
      </p>

      <div style={{ position: 'relative', marginTop: '18px' }}>
        <Search
          size={19}
          style={{
            position: 'absolute',
            left: '13px',
            top: '13px',
            color: '#888'
          }}
        />

        <input
          style={{ ...styles.input, paddingLeft: '42px', paddingRight: '42px' }}
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search topics, concepts or keywords..."
        />

        {query && (
          <button
            onClick={() => setQuery('')}
            style={{
              position: 'absolute',
              right: '10px',
              top: '11px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer'
            }}
          >
            <X size={19} />
          </button>
        )}
      </div>

      {query.trim() && (
        <p style={{ color: '#7655d8', marginTop: '15px' }}>
          {results.length} matching result(s) found
        </p>
      )}

      {!query.trim() && (
        <p style={{ color: '#999', marginTop: '20px' }}>
          Enter a keyword to start searching.
        </p>
      )}

      {query.trim() && results.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '25px',
          color: '#888'
        }}>
          <Search size={35} />
          <p>No matching content found.</p>
          <small>Try another keyword.</small>
        </div>
      )}

      {results.map(result => (
        <div key={result.id} style={styles.result}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#7655d8'
          }}>
            {result.id.startsWith('pdf-')
              ? <FileText size={17} />
              : <BookOpen size={17} />
            }
            <strong>{result.title}</strong>
          </div>

          <p style={{
            fontSize: '13px',
            color: '#888',
            margin: '7px 0'
          }}>
            Source: {result.source}
          </p>

          <p style={{ lineHeight: 1.6, marginBottom: 0 }}>
            {highlightText(result.content)}
          </p>
        </div>
      ))}
    </div>
  );
}
