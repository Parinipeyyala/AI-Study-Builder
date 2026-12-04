
import React, { useState } from 'react';
import { Bell, Clock, CalendarCheck, AlertCircle } from 'lucide-react';

export default function RevisionReminder() {
  const [, setRefresh] = useState(0);

  const tasks = JSON.parse(
    localStorage.getItem('studybuilder-tasks') || '[]'
  );

  // Compare dates without including the current time.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const reminders = tasks
    .filter(task => !task.completed && task.date)
    .map(task => {
      const dueDate = new Date(`${task.date}T00:00:00`);

      let status = 'Upcoming';

      if (Number.isNaN(dueDate.getTime())) {
        status = 'No valid date';
      } else if (dueDate < today) {
        status = 'Overdue';
      } else if (dueDate.getTime() === today.getTime()) {
        status = 'Due Today';
      }

      return { ...task, status, dueDate };
    })
    .sort((a, b) => a.dueDate - b.dueDate);

  const overdue = reminders.filter(
    task => task.status === 'Overdue'
  );

  const dueToday = reminders.filter(
    task => task.status === 'Due Today'
  );

  const upcoming = reminders.filter(
    task => task.status === 'Upcoming'
  );

  function renderTasks(list) {
    if (list.length === 0) {
      return <p style={{ color: '#888' }}>No tasks here. Great!</p>;
    }

    return list.map((task, index) => (
      <div key={task.id ?? `${task.subject}-${task.date}-${index}`}
        style={{
          padding: 14,
          marginTop: 10,
          background: '#faf9ff',
          borderRadius: 10,
          border: '1px solid #eeeaf8'
        }}>
        <strong>{task.topic || task.subject || 'Study task'}</strong>

        <p style={{ margin: '5px 0', color: '#777', fontSize: 13 }}>
          Subject: {task.subject || 'General'}
        </p>

        <p style={{ margin: 0, color: '#777', fontSize: 13 }}>
          Due: {task.dueDate.toLocaleDateString()}
        </p>
      </div>
    ));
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
          <Bell size={22} /> Smart Revision Reminders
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

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
        gap: 12,
        marginTop: 20
      }}>
        <div style={{ background: '#fff0f0', padding: 14, borderRadius: 10 }}>
          <AlertCircle color="#d64545" />
          <h2>{overdue.length}</h2>
          <p>Overdue</p>
        </div>

        <div style={{ background: '#fff7e8', padding: 14, borderRadius: 10 }}>
          <Clock color="#d58a20" />
          <h2>{dueToday.length}</h2>
          <p>Due Today</p>
        </div>

        <div style={{ background: '#eef8f1', padding: 14, borderRadius: 10 }}>
          <CalendarCheck color="#24945b" />
          <h2>{upcoming.length}</h2>
          <p>Upcoming</p>
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <h3>Overdue Tasks</h3>
        {renderTasks(overdue)}
      </div>

      <div style={{ marginTop: 24 }}>
        <h3>Due Today</h3>
        {renderTasks(dueToday)}
      </div>

      <div style={{ marginTop: 24 }}>
        <h3>Upcoming Tasks</h3>
        {renderTasks(upcoming)}
      </div>

      <p style={{ color: '#888', fontSize: 12, marginTop: 18 }}>
        Reminders are displayed inside this website. Browser or phone
        notifications are not enabled in this demo.
      </p>
    </section>
  );
}
