
import React, { useState } from 'react';
import { History, Clock, BookOpen, Trash2 } from 'lucide-react';

export default function StudySessionHistory() {
  const [history, setHistory] = useState(() =>
    JSON.parse(
      localStorage.getItem('studybuilder-session-history') || '[]'
    )
  );

  const totalSessions = history.length;

  const totalMinutes = history.reduce(
    (sum, session) => sum + Number(session.duration || 0),
    0
  );

  function clearHistory() {
    if (!window.confirm('Clear all study session history?')) return;

    localStorage.removeItem('studybuilder-session-history');
    setHistory([]);
  }

  return (
    <section style={{
      background: '#fff',
      padding: 24,
      borderRadius: 16,
      marginTop: 24,
      boxShadow: '0 4px 18px rgba(40,30,80,0.06)'
    }}>
      <h2 style={{ color: '#30245c' }}>
        <History size={22} /> Study Session History
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 14,
        marginTop: 20
      }}>
        <div style={{ background: '#f1edff', padding: 16, borderRadius: 12 }}>
          <BookOpen color="#6956e8" />
          <h2>{totalSessions}</h2>
          <p>Completed Sessions</p>
        </div>

        <div style={{ background: '#eaf8f0', padding: 16, borderRadius: 12 }}>
          <Clock color="#21965b" />
          <h2>{totalMinutes} min</h2>
          <p>Total Focus Time</p>
        </div>
      </div>

      <h3 style={{ marginTop: 25 }}>Recent Sessions</h3>

      {history.length === 0 ? (
        <p style={{ color: '#888' }}>
          No completed study sessions yet. Complete a Pomodoro session to see it here.
        </p>
      ) : (
        history.map(session => (
          <div key={session.id} style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12,
            padding: 14,
            marginTop: 10,
            background: '#f8f7ff',
            borderRadius: 10
          }}>
            <div>
              <strong>Study Session</strong>
              <p style={{ color: '#888', fontSize: 12, margin: '5px 0 0' }}>
                {new Date(session.date).toLocaleString()}
              </p>
            </div>

            <strong>{session.duration} min</strong>
          </div>
        ))
      )}

      {history.length > 0 && (
        <button
          onClick={clearHistory}
          style={{
            marginTop: 18,
            background: '#fff0f0',
            color: '#c0394b',
            border: 0,
            padding: '11px 16px',
            borderRadius: 8,
            cursor: 'pointer'
          }}
        >
          <Trash2 size={15} /> Clear History
        </button>
      )}
    </section>
  );
}
