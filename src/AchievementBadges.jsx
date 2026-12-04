
import React, { useState } from 'react';
import {
  Trophy, Star, Award, Target, Flame, BookOpen, RefreshCw
} from 'lucide-react';

export default function AchievementBadges() {
  const [refresh, setRefresh] = useState(0);

  const quizzes = JSON.parse(
    localStorage.getItem('studybuilder-quiz-results') || '[]'
  );

  const tasks = JSON.parse(
    localStorage.getItem('studybuilder-tasks') || '[]'
  );

  const sessions = JSON.parse(
    localStorage.getItem('studybuilder-session-history') || '[]'
  );

  const completedTasks = tasks.filter(task => task.completed).length;

  const achievements = [
    {
      name: 'First Quiz',
      description: 'Complete your first quiz',
      icon: <Star size={28} />,
      unlocked: quizzes.length >= 1
    },
    {
      name: 'Quiz Master',
      description: 'Complete 10 quizzes',
      icon: <Trophy size={28} />,
      unlocked: quizzes.length >= 10
    },
    {
      name: 'Study Planner',
      description: 'Complete 5 study tasks',
      icon: <BookOpen size={28} />,
      unlocked: completedTasks >= 5
    },
    {
      name: 'Focus Champion',
      description: 'Complete 5 focus sessions',
      icon: <Target size={28} />,
      unlocked: sessions.length >= 5
    },
    {
      name: 'Consistent Learner',
      description: 'Complete 10 study tasks',
      icon: <Flame size={28} />,
      unlocked: completedTasks >= 10
    },
    {
      name: 'High Achiever',
      description: 'Score 90% or above in a quiz',
      icon: <Award size={28} />,
      unlocked: quizzes.some(
        quiz => Number(quiz.percentage || 0) >= 90
      )
    }
  ];

  const unlocked = achievements.filter(item => item.unlocked).length;

  return (
    <section className="achievement-panel">
      <h2><Trophy size={23} /> Rewards & Achievements</h2>

      <p>Celebrate your learning milestones!</p>

      <div className="achievement-progress">
        <h3>{unlocked} / {achievements.length} Badges Unlocked</h3>
        <progress
          value={unlocked}
          max={achievements.length}
        />
      </div>

      <button onClick={() => setRefresh(value => value + 1)}>
        <RefreshCw size={16} /> Refresh Achievements
      </button>

      <div className="achievement-grid">
        {achievements.map(item => (
          <div
            key={item.name}
            className={`achievement-card ${
              item.unlocked ? 'unlocked' : 'locked'
            }`}
          >
            {item.icon}
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <strong>
              {item.unlocked ? 'Unlocked' : 'Locked'}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}
