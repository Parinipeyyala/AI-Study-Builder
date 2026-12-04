
import React, { useMemo } from 'react';
import { BarChart3, Clock, Target } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';

export default function PomodoroAnalytics() {
  const history = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem('studybuilder-pomodoro-history') || '[]'
      );
    } catch {
      return [];
    }
  }, []);

  const weeklyData = useMemo(() => {
    const today = new Date();
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const dateKey = date.toLocaleDateString('en-CA');

      const minutes = history
        .filter(item => item.date === dateKey)
        .reduce((total, item) => total + Number(item.duration || 0), 0);

      days.push({
        day: date.toLocaleDateString('en-US', {
          weekday: 'short'
        }),
        minutes
      });
    }

    return days;
  }, [history]);

  const totalMinutes = weeklyData.reduce(
    (total, day) => total + day.minutes,
    0
  );

  const totalSessions = weeklyData.reduce(
    (total, day) => total + day.minutes / 25,
    0
  );

  return (
    <section style={{
      background: '#fff',
      padding: 24,
      borderRadius: 18,
      marginTop: 24,
      boxShadow: '0 4px 18px rgba(40,30,80,0.06)'
    }}>
      <h2 style={{ color: '#30245c' }}>
        <BarChart3 size={23} /> Weekly Focus Analytics
      </h2>

      <p style={{ color: '#888' }}>
        Track your completed Pomodoro study sessions.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: 15,
        marginTop: 20
      }}>
        <div style={{
          background: '#f4f0ff',
          padding: 16,
          borderRadius: 12
        }}>
          <Clock color="#6956e8" />
          <h2>{totalMinutes} min</h2>
          <p>Weekly Focus Time</p>
        </div>

        <div style={{
          background: '#f4f0ff',
          padding: 16,
          borderRadius: 12
        }}>
          <Target color="#6956e8" />
          <h2>{Math.round(totalSessions)}</h2>
          <p>Focus Sessions</p>
        </div>
      </div>

      <div style={{ width: '100%', height: 280, marginTop: 25 }}>
        {history.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#888' }}>
            Complete a focus session to see your weekly chart.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip formatter={(value) => [`${value} min`, 'Focus Time']} />
              <Bar
                dataKey="minutes"
                fill="#6956e8"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
