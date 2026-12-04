
import React, { useState } from 'react';
import { History, Clock, BookOpen, Trash2 } from 'lucide-react';

export default function SessionHistory() {
  const [history, setHistory] = useState(() =>
    JSON.parse(
      localStorage.getItem('studybuilder-session-history') || '[]'
    )
  );

  const totalSessions = history.length;

  const totalMinutes = history.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  );

  function clearHistory() {
    if (!window.confirm('Are you sure you want to clear session history?')) {
      return;
    }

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
        <History size={23} /> Study Session History
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 14,
        marginTop: 20
      }}>
        <div style={{
          background: '#f1edff',
          padding: 18,
          borderRadius: 12
        }}>
          <BookOpen color="#6956e8" />
          <h2>{totalSessions}</h2>
          <p>Focus Sessions</p>
        </div>

        <div style={{
          background: '#eaf8f0',
          padding: 18,
          borderRadius: 12
        }}>
          <Clock color="#21965b" />
          <h2>{totalMinutes}</h2>
          <p>Total Focus Minutes</p>
        </div>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 25
      }}>
        <h3>Recent Sessions</h3>

        <button
          onClick={clearHistory}
          disabled={history.length === 0}
          style={{
            background: '#fff0f0',
            color: '#d64545',
            border: 0,
            padding: '9px 12px',
            borderRadius: 8,
            cursor: 'pointer'
          }}
        >
          <Trash2 size={15} /> Clear History
        </button>
      </div>

      {history.length === 0 ? (
        <p style={{ color: '#888', marginTop: 15 }}>
          No completed focus sessions yet. Start your Pomodoro timer!
        </p>
      ) : (
        history.map(session => (
          <div key={session.id} style={{
            background: '#f8f7ff',
            padding: 14,
            borderRadius: 10,
            marginTop: 10,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10
          }}>
            <div>
              <strong>{session.type}</strong>
              <p style={{
                color: '#888',
                fontSize: 12,
                margin: '5px 0 0'
              }}>
                {session.date}
              </p>
            </div>

            <strong style={{ color: '#6956e8' }}>
              {session.duration} minutes
            </strong>
          </div>
        ))
      )}

      <p style={{ color: '#888', fontSize: 12, marginTop: 16 }}>
        Only completed focus sessions are recorded. History is saved
        in your browser.
      </p>
    </section>
  );
}
