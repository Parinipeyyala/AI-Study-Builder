
import React, { useState } from 'react';
import { Flame, CalendarDays, Trophy } from 'lucide-react';

export default function StudyStreak() {
  const [refresh, setRefresh] = useState(0);

  const tasks = JSON.parse(
    localStorage.getItem('studybuilder-tasks') || '[]'
  );

  // Collect dates on which at least one task was completed.
  const studyDates = [...new Set(
    tasks
      .filter(task => task.completed && task.date)
      .map(task => task.date)
  )].sort();

  const dateKey = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const completedDates = new Set(studyDates);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Current streak can continue from today or yesterday.
  const checkDate = new Date(today);

  if (!completedDates.has(dateKey(checkDate))) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  let currentStreak = 0;

  while (completedDates.has(dateKey(checkDate))) {
    currentStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Calculate the longest consecutive streak.
  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate = null;

  studyDates.forEach(value => {
    const currentDate = new Date(`${value}T00:00:00`);

    if (previousDate) {
      const difference = Math.round(
        (currentDate - previousDate) / 86400000
      );

      runningStreak = difference === 1
        ? runningStreak + 1
        : 1;
    } else {
      runningStreak = 1;
    }

    longestStreak = Math.max(longestStreak, runningStreak);
    previousDate = currentDate;
  });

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
          <Flame size={23} color="#f28b35" /> Study Streak Tracker
        </h2>

        <button
          onClick={() => setRefresh(value => value + 1)}
          style={{
            background: '#6956e8',
            color: '#fff',
            border: 0,
            borderRadius: 8,
            padding: '9px 14px',
            cursor: 'pointer'
          }}
        >
          Refresh
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 14,
        marginTop: 22
      }}>
        <div style={{
          background: '#fff3e8',
          padding: 18,
          borderRadius: 12
        }}>
          <Flame color="#ed842d" size={25} />
          <h1>{currentStreak} days</h1>
          <p>Current Streak</p>
        </div>

        <div style={{
          background: '#f1edff',
          padding: 18,
          borderRadius: 12
        }}>
          <Trophy color="#6956e8" size={25} />
          <h1>{longestStreak} days</h1>
          <p>Longest Streak</p>
        </div>

        <div style={{
          background: '#eaf8f0',
          padding: 18,
          borderRadius: 12
        }}>
          <CalendarDays color="#21965b" size={25} />
          <h1>{studyDates.length}</h1>
          <p>Total Study Days</p>
        </div>
      </div>

      <div style={{
        marginTop: 20,
        padding: 16,
        background: '#f8f7ff',
        borderRadius: 12
      }}>
        <h3>
          {currentStreak > 0
            ? 'Keep your learning streak alive!'
            : 'Start your study streak today!'}
        </h3>
        <p style={{ color: '#777' }}>
          Complete at least one task each day to build your streak.
        </p>
      </div>

      <p style={{ color: '#888', fontSize: 12, marginTop: 15 }}>
        Streaks are calculated from completed Study Planner tasks.
      </p>
    </section>
  );
}
