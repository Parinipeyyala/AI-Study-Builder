import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Brain,
  Layers,
  CalendarCheck,
  Target,
  Award,
  RefreshCw
} from 'lucide-react';

export default function PerformanceDashboard() {
  const [stats, setStats] = useState({
    quizResults: [],
    tasks: [],
    knownCards: [],
    cards: []
  });

  function loadStats() {
    try {
      const quizResults = JSON.parse(
        localStorage.getItem('studybuilder-quiz-results') || '[]'
      );

      const tasks = JSON.parse(
        localStorage.getItem('studybuilder-tasks') || '[]'
      );

      const knownCards = JSON.parse(
        localStorage.getItem('studybuilder-flashcards-known') || '[]'
      );

      const cards = JSON.parse(
        localStorage.getItem('studybuilder-flashcards') || '[]'
      );

      setStats({ quizResults, tasks, knownCards, cards });
    } catch {
      setStats({
        quizResults: [],
        tasks: [],
        knownCards: [],
        cards: []
      });
    }
  }

  useEffect(() => {
    loadStats();

    // Refresh when another browser tab changes saved progress.
    function handleStorageChange() {
      loadStats();
    }

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const totalQuizzes = stats.quizResults.length;

  const averageScore = totalQuizzes
    ? Math.round(
        stats.quizResults.reduce(
          (total, quiz) => total + quiz.percentage,
          0
        ) / totalQuizzes
      )
    : 0;

  const completedTasks = stats.tasks.filter(
    task => task.completed
  ).length;

  const totalTasks = stats.tasks.length;

  const completedCards = stats.knownCards.length;
  const totalCards = stats.cards.length;

  const taskProgress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  const cardProgress = totalCards
    ? Math.round((completedCards / totalCards) * 100)
    : 0;

  return (
    <section className="section" id="performance-dashboard">
      <div className="section-heading">
        <div>
          <h2>
            <TrendingUp size={23} /> Performance Dashboard
          </h2>
          <p>Track your learning progress and achievements.</p>
        </div>

        <button
          type="button"
          onClick={loadStats}
          style={refreshButton}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div style={statsGrid}>
        <StatCard
          icon={<Brain size={23} />}
          title="Quizzes Completed"
          value={totalQuizzes}
          description="Total completed quizzes"
        />

        <StatCard
          icon={<Target size={23} />}
          title="Average Score"
          value={`${averageScore}%`}
          description="Your average quiz performance"
        />

        <StatCard
          icon={<Layers size={23} />}
          title="Cards Learned"
          value={`${completedCards}/${totalCards}`}
          description="Flashcards marked as known"
        />

        <StatCard
          icon={<CalendarCheck size={23} />}
          title="Tasks Completed"
          value={`${completedTasks}/${totalTasks}`}
          description="Study planner progress"
        />
      </div>

      <div style={progressPanel}>
        <h3>Learning Progress</h3>

        <ProgressBar
          label="Study Plan"
          value={taskProgress}
        />

        <ProgressBar
          label="Flashcard Revision"
          value={cardProgress}
        />

        <ProgressBar
          label="Quiz Performance"
          value={averageScore}
        />
      </div>

      <div style={progressPanel}>
        <h3>
          <Award size={20} /> Recent Quiz Results
        </h3>

        {stats.quizResults.length === 0 ? (
          <p style={emptyText}>
            No quiz results yet. Complete a quiz to see your performance here.
          </p>
        ) : (
          [...stats.quizResults]
            .reverse()
            .slice(0, 5)
            .map((quiz, index) => (
              <div key={`${quiz.date}-${index}`} style={resultRow}>
                <div>
                  <strong>Quiz {stats.quizResults.length - index}</strong>
                  <p style={dateText}>
                    {new Date(quiz.date).toLocaleString()}
                  </p>
                </div>

                <strong style={{ color: '#6956e8' }}>
                  {quiz.score}/{quiz.total} ({quiz.percentage}%)
                </strong>
              </div>
            ))
        )}
      </div>
    </section>
  );
}

function StatCard({ icon, title, value, description }) {
  return (
    <div style={statCard}>
      <div style={statIcon}>{icon}</div>
      <p style={statTitle}>{title}</p>
      <h2 style={statValue}>{value}</h2>
      <p style={statDescription}>{description}</p>
    </div>
  );
}

function ProgressBar({ label, value }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={progressLabel}>
        <strong>{label}</strong>
        <span>{value}%</span>
      </div>

      <div style={progressTrack}>
        <div
          style={{
            ...progressFill,
            width: `${value}%`
          }}
        />
      </div>
    </div>
  );
}

const statsGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
  gap: 16,
  marginBottom: 24
};

const statCard = {
  background: '#fff',
  padding: 22,
  borderRadius: 16,
  border: '1px solid #eeedf5'
};

const statIcon = {
  color: '#6956e8',
  marginBottom: 12
};

const statTitle = {
  color: '#77758c',
  fontSize: 13,
  margin: 0
};

const statValue = {
  color: '#28243d',
  fontSize: 28,
  margin: '8px 0'
};

const statDescription = {
  color: '#89879b',
  fontSize: 12,
  margin: 0
};

const progressPanel = {
  background: '#fff',
  border: '1px solid #eeedf5',
  borderRadius: 16,
  padding: 22,
  marginBottom: 20
};

const progressLabel = {
  display: 'flex',
  justifyContent: 'space-between',
  marginBottom: 9,
  fontSize: 13
};

const progressTrack = {
  height: 10,
  background: '#eeeaf8',
  borderRadius: 20,
  overflow: 'hidden'
};

const progressFill = {
  height: '100%',
  background: '#6956e8',
  borderRadius: 20,
  transition: 'width 0.3s ease'
};

const resultRow = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 12,
  padding: '14px 0',
  borderBottom: '1px solid #eeedf5'
};

const dateText = {
  fontSize: 12,
  color: '#89879b',
  margin: '5px 0 0'
};

const emptyText = {
  color: '#89879b',
  fontSize: 14
};

const refreshButton = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  padding: '10px 14px',
  background: '#f0edff',
  color: '#6956e8',
  border: 0,
  borderRadius: 9,
  cursor: 'pointer'
};