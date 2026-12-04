
import React, { useState } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';

export default function SubjectProgress() {
  const [refresh, setRefresh] = useState(0);

  const tasks = JSON.parse(
    localStorage.getItem('studybuilder-tasks') || '[]'
  );

  const subjects = {};

  tasks.forEach(task => {
    const name = task.subject?.trim() || 'Other';

    if (!subjects[name]) {
      subjects[name] = {
        total: 0,
        completed: 0
      };
    }

    subjects[name].total += 1;

    if (task.completed) {
      subjects[name].completed += 1;
    }
  });

  const subjectList = Object.entries(subjects);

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
          <BookOpen size={22} /> Subject-wise Progress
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
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {subjectList.length === 0 ? (
        <p style={{ color: '#888', marginTop: 20 }}>
          No subjects found. Add study tasks in your Study Planner first.
        </p>
      ) : (
        subjectList.map(([name, data]) => {
          const percentage = Math.round(
            (data.completed / data.total) * 100
          );

          return (
            <div key={name} style={{ marginTop: 24 }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 10
              }}>
                <strong>{name}</strong>
                <span>{percentage}%</span>
              </div>

              <div style={{
                height: 12,
                background: '#eeeaf8',
                borderRadius: 20,
                marginTop: 9,
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${percentage}%`,
                  height: '100%',
                  background: '#6956e8',
                  borderRadius: 20
                }} />
              </div>

              <p style={{
                color: '#888',
                fontSize: 13,
                marginTop: 7
              }}>
                {data.completed} completed out of {data.total} tasks
              </p>
            </div>
          );
        })
      )}
    </section>
  );
}
