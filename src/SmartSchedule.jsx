
import React, { useState } from 'react';
import { CalendarDays, Sparkles, RefreshCw } from 'lucide-react';

export default function SmartSchedule() {
  const [schedule, setSchedule] = useState([]);
  const [message, setMessage] = useState('');

  function generateSchedule() {
    const tasks = JSON.parse(
      localStorage.getItem('studybuilder-tasks') || '[]'
    );

    const pendingTasks = tasks.filter(task => !task.completed);

    if (pendingTasks.length === 0) {
      setSchedule([]);
      setMessage('No pending tasks found. Add tasks in your Study Planner first!');
      return;
    }

    // Divide pending tasks across the next seven days.
    const result = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() + index);

      return {
        date: date.toLocaleDateString('en-US', {
          weekday: 'long',
          day: 'numeric',
          month: 'short'
        }),
        tasks: []
      };
    });

    pendingTasks.forEach((task, index) => {
      result[index % 7].tasks.push(task);
    });

    setSchedule(result);
    setMessage('Your 7-day study schedule is ready!');
  }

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
        alignItems: 'center',
        gap: 10
      }}>
        <h2 style={{ color: '#30245c' }}>
          <CalendarDays size={23} /> Smart Study Schedule
        </h2>
      </div>

      <p style={{ color: '#888', fontSize: 14 }}>
        Generate a 7-day plan using your pending Study Planner tasks.
      </p>

      <button
        onClick={generateSchedule}
        style={{
          background: '#6956e8',
          color: '#fff',
          border: 0,
          borderRadius: 9,
          padding: '12px 18px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginTop: 16
        }}
      >
        <Sparkles size={17} />
        Generate My Schedule
      </button>

      {message && (
        <p style={{ color: '#5141c5', marginTop: 15 }}>
          {message}
        </p>
      )}

      {schedule.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
          marginTop: 20
        }}>
          {schedule.map((day, index) => (
            <div key={index} style={{
              background: '#f8f7ff',
              padding: 16,
              borderRadius: 12,
              border: '1px solid #eeeaf8'
            }}>
              <h3 style={{ color: '#5141c5' }}>
                {day.date}
              </h3>

              {day.tasks.length === 0 ? (
                <p style={{ color: '#999', fontSize: 13 }}>
                  Free study day
                </p>
              ) : (
                day.tasks.map((task, taskIndex) => (
                  <div key={task.id ?? taskIndex} style={{
                    background: '#fff',
                    padding: 11,
                    borderRadius: 8,
                    marginTop: 9
                  }}>
                    <strong>
                      {task.topic || task.subject || 'Study task'}
                    </strong>
                    <p style={{
                      color: '#888',
                      fontSize: 12,
                      margin: '5px 0 0'
                    }}>
                      {task.subject || 'General'}
                    </p>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      )}

      <p style={{ color: '#888', fontSize: 12, marginTop: 18 }}>
        Demo feature: tasks are distributed in order across seven days.
        The generated schedule does not change your original planner tasks.
      </p>
    </section>
  );
}
