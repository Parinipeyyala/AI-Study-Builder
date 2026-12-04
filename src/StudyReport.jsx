
import React, { useState } from 'react';
import { Target, TrendingUp, BookOpen, Lightbulb } from 'lucide-react';

export default function StudyReport() {
  const [refresh, setRefresh] = useState(0);

  const quizzes = JSON.parse(
    localStorage.getItem('studybuilder-quiz-results') || '[]'
  );

  const tasks = JSON.parse(
    localStorage.getItem('studybuilder-tasks') || '[]'
  );

  const totalQuizzes = quizzes.length;

  const averageScore = totalQuizzes
    ? Math.round(
        quizzes.reduce(
          (sum, quiz) => sum + Number(quiz.percentage ??
            (quiz.total ? (quiz.score / quiz.total) * 100 : 0)),
          0
        ) / totalQuizzes
      )
    : 0;

  const completedTasks = tasks.filter(
    task => task.completed
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  let performance = 'Not enough data';
  let suggestion = 'Take your first practice quiz to receive a performance report.';

  if (totalQuizzes > 0) {
    if (averageScore >= 80) {
      performance = 'Excellent';
      suggestion = 'Great work! Try more challenging questions and revise difficult concepts regularly.';
    } else if (averageScore >= 60) {
      performance = 'Good';
      suggestion = 'You are making progress. Review incorrect answers and practise those concepts again.';
    } else {
      performance = 'Needs Improvement';
      suggestion = 'Spend more time understanding the basics. Read your notes and take another practice quiz.';
    }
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
        gap: 12
      }}>
        <h2 style={{ color: '#30245c' }}>
          <Target size={22} /> Study Performance Report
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
        marginTop: 20
      }}>
        <div style={{ background: '#f1edff', padding: 16, borderRadius: 12 }}>
          <TrendingUp color="#6956e8" />
          <h2>{averageScore}%</h2>
          <p>Average Quiz Score</p>
        </div>

        <div style={{ background: '#eaf8f0', padding: 16, borderRadius: 12 }}>
          <BookOpen color="#21965b" />
          <h2>{completedTasks}</h2>
          <p>Completed Tasks</p>
        </div>

        <div style={{ background: '#fff4e8', padding: 16, borderRadius: 12 }}>
          <Target color="#e58a28" />
          <h2>{pendingTasks}</h2>
          <p>Pending Tasks</p>
        </div>
      </div>

      <div style={{
        marginTop: 20,
        padding: 18,
        background: '#f8f7ff',
        borderRadius: 12
      }}>
        <h3>Overall Performance: {performance}</h3>
        <p>Quizzes attempted: {totalQuizzes}</p>
        <p>Study tasks created: {tasks.length}</p>
      </div>

      <div style={{
        marginTop: 16,
        padding: 18,
        background: '#fff9e9',
        borderRadius: 12
      }}>
        <h3>
          <Lightbulb size={19} /> Study Recommendation
        </h3>
        <p>{suggestion}</p>
      </div>

      <p style={{ color: '#888', fontSize: 12, marginTop: 15 }}>
        This demo report uses your saved quiz scores and study tasks.
        It does not yet identify individual weak subjects or topics.
      </p>
    </section>
  );
}
