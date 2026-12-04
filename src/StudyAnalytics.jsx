
import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  BarChart3,
  Clock,
  Target,
  TrendingUp,
  RefreshCw
} from 'lucide-react';

const HISTORY_KEY = 'studybuilder-session-history';

export default function StudyAnalytics() {
  const [history, setHistory] = useState([]);

  function loadHistory() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(HISTORY_KEY) || '[]'
      );

      setHistory(Array.isArray(saved) ? saved : []);
    } catch {
      setHistory([]);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const totalSessions = history.length;

  const totalMinutes = history.reduce(
    (total, session) => total + Number(session.duration || 0),
    0
  );

  const averageMinutes = totalSessions
    ? Math.round(totalMinutes / totalSessions)
    : 0;

  function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getDateKey(date);

    const daySessions = history.filter(session => {
      const sessionDate = new Date(Number(session.id));
      return (
        !Number.isNaN(sessionDate.getTime()) &&
        getDateKey(sessionDate) === dateKey
      );
    });

    const minutes = daySessions.reduce(
      (total, session) => total + Number(session.duration || 0),
      0
    );

    return {
      day: date.toLocaleDateString('en-US', {
        weekday: 'short'
      }),
      minutes,
      sessions: daySessions.length
    };
  });

  const mostProductiveDay = weeklyData.reduce(
    (best, current) =>
      current.minutes > best.minutes ? current : best,
    { day: '-', minutes: 0 }
  );

  const cardStyle = {
    background: '#ffffff',
    borderRadius: '14px',
    padding: '20px',
    boxShadow: '0 3px 12px rgba(0,0,0,0.06)',
    border: '1px solid #eee'
  };

  return (
    <div style={{
      padding: '24px',
      background: '#f8f7ff',
      borderRadius: '16px',
      marginTop: '25px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '22px'
      }}>
        <div>
          <h2 style={{ margin: 0, color: '#39256b' }}>
            <BarChart3
              size={24}
              style={{ verticalAlign: 'middle', marginRight: '8px' }}
            />
            Study Analytics
          </h2>
          <p style={{ color: '#777', marginBottom: 0 }}>
            Understand your study performance.
          </p>
        </div>

        <button
          onClick={loadHistory}
          style={{
            padding: '10px 15px',
            border: 'none',
            borderRadius: '8px',
            background: '#6c4bd3',
            color: 'white',
            cursor: 'pointer'
          }}
        >
          <RefreshCw size={15} style={{ verticalAlign: 'middle' }} />
          {' '}Refresh
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '25px'
      }}>
        <div style={cardStyle}>
          <Clock color="#6c4bd3" size={25} />
          <h3 style={{ color: '#777', fontSize: '14px' }}>
            Total Focus Time
          </h3>
          <h2 style={{ color: '#39256b', margin: 0 }}>
            {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
          </h2>
        </div>

        <div style={cardStyle}>
          <Target color="#219653" size={25} />
          <h3 style={{ color: '#777', fontSize: '14px' }}>
            Completed Sessions
          </h3>
          <h2 style={{ color: '#219653', margin: 0 }}>
            {totalSessions}
          </h2>
        </div>

        <div style={cardStyle}>
          <TrendingUp color="#e58a24" size={25} />
          <h3 style={{ color: '#777', fontSize: '14px' }}>
            Average Session
          </h3>
          <h2 style={{ color: '#e58a24', margin: 0 }}>
            {averageMinutes} min
          </h2>
        </div>

        <div style={cardStyle}>
          <BarChart3 color="#2878c8" size={25} />
          <h3 style={{ color: '#777', fontSize: '14px' }}>
            Most Productive Day
          </h3>
          <h2 style={{ color: '#2878c8', margin: 0 }}>
            {mostProductiveDay.minutes > 0
              ? mostProductiveDay.day
              : '-'}
          </h2>
          <small style={{ color: '#777' }}>
            {mostProductiveDay.minutes} focus minutes
          </small>
        </div>
      </div>

      <div style={{
        ...cardStyle,
        padding: '22px'
      }}>
        <h3 style={{ color: '#39256b', marginTop: 0 }}>
          Weekly Focus Time
        </h3>

        <p style={{ color: '#777', fontSize: '13px' }}>
          Focus minutes recorded during the last 7 days.
        </p>

        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip
                formatter={(value) => [`${value} minutes`, 'Focus Time']}
              />
              <Bar
                dataKey="minutes"
                fill="#7655d6"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{
        ...cardStyle,
        marginTop: '18px'
      }}>
        <h3 style={{ color: '#39256b', marginTop: 0 }}>
          Daily Session Details
        </h3>

        {weeklyData.map((day, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid #eee'
            }}
          >
            <strong>{day.day}</strong>
            <span style={{ color: '#666' }}>
              {day.sessions} sessions
            </span>
            <strong style={{ color: '#6c4bd3' }}>
              {day.minutes} min
            </strong>
          </div>
        ))}

        {totalSessions === 0 && (
          <p style={{ color: '#888', textAlign: 'center' }}>
            Complete a Pomodoro focus session to see your analytics.
          </p>
        )}
      </div>
    </div>
  );
}
