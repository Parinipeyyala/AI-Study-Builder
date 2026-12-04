
import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';

export default function WeeklyProgress() {
  const [refresh, setRefresh] = useState(0);

  const tasks = JSON.parse(
    localStorage.getItem('studybuilder-tasks') || '[]'
  );

  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const key = date.toLocaleDateString('en-CA');

    const completed = tasks.filter(task => {
      const taskDate = task.date;
      return taskDate === key && task.completed;
    }).length;

    days.push({
      day: date.toLocaleDateString('en-US', {
        weekday: 'short'
      }),
      completed
    });
  }

  const max = Math.max(1, ...days.map(day => day.completed));

  return (
    <section style={{
      background: '#fff',
      padding: 24,
      borderRadius: 16,
      marginTop: 24,
      boxShadow: '0 4px 18px rgba(40,30,80,0.06)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h2 style={{ color: '#30245c' }}>
          <BarChart3 size={22} /> Weekly Study Progress
        </h2>

        <button
          onClick={() => setRefresh(value => value + 1)}
          style={{
            background: '#6956e8',
            color: '#fff',
            border: 0,
            padding: '9px 14px',
            borderRadius: 8,
            cursor: 'pointer'
          }}
        >
          Refresh
        </button>
      </div>

      <p style={{ color: '#888', fontSize: 13 }}>
        Completed study tasks over the last 7 days
      </p>

      <div style={{
        display: 'flex',
        alignItems: 'end',
        justifyContent: 'space-around',
        height: 190,
        gap: 12,
        marginTop: 25
      }}>
        {days.map((item, index) => (
          <div key={index} style={{
            flex: 1,
            textAlign: 'center',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'end',
            alignItems: 'center',
            gap: 8
          }}>
            <span style={{ fontSize: 12, color: '#5141c5' }}>
              {item.completed}
            </span>

            <div style={{
              width: '75%',
              maxWidth: 42,
              height: `${Math.max(
                5,
                (item.completed / max) * 130
              )}px`,
              background: 'linear-gradient(180deg, #927cff, #6956e8)',
              borderRadius: '7px 7px 0 0',
              transition: 'height 0.3s'
            }} />

            <span style={{ fontSize: 12, color: '#777' }}>
              {item.day}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
