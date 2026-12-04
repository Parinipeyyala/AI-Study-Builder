
import React, { useEffect, useState } from 'react';
import {
  Trophy,
  Medal,
  Star,
  Flame,
  Target,
  BookOpen,
  Award,
  Lock,
  RefreshCw
} from 'lucide-react';

const TASK_KEY = 'studybuilder-tasks';
const SESSION_KEY = 'studybuilder-session-history';
const BADGE_KEY = 'studybuilder-earned-badges';

const badgeList = [
  {
    id: 'first-session',
    title: 'First Step',
    description: 'Complete your first Pomodoro session.',
    icon: 'star',
    requirement: '1 focus session'
  },
  {
    id: 'five-sessions',
    title: 'Focused Learner',
    description: 'Complete 5 focus sessions.',
    icon: 'target',
    requirement: '5 focus sessions'
  },
  {
    id: 'twenty-sessions',
    title: 'Focus Champion',
    description: 'Complete 20 focus sessions.',
    icon: 'medal',
    requirement: '20 focus sessions'
  },
  {
    id: 'fifty-sessions',
    title: 'Study Master',
    description: 'Complete 50 focus sessions.',
    icon: 'trophy',
    requirement: '50 focus sessions'
  },
  {
    id: 'first-task',
    title: 'Task Starter',
    description: 'Complete your first study task.',
    icon: 'book',
    requirement: '1 completed task'
  },
  {
    id: 'ten-tasks',
    title: 'Task Finisher',
    description: 'Complete 10 study tasks.',
    icon: 'flame',
    requirement: '10 completed tasks'
  },
  {
    id: 'five-hours',
    title: 'Time Investor',
    description: 'Study for a total of 5 hours.',
    icon: 'award',
    requirement: '300 focus minutes'
  }
];

const iconMap = {
  star: Star,
  target: Target,
  medal: Medal,
  trophy: Trophy,
  book: BookOpen,
  flame: Flame,
  award: Award
};

export default function Achievements() {
  const [earnedBadges, setEarnedBadges] = useState([]);
  const [sessionCount, setSessionCount] = useState(0);
  const [taskCount, setTaskCount] = useState(0);
  const [focusMinutes, setFocusMinutes] = useState(0);

  function loadAchievements() {
    try {
      const sessions = JSON.parse(
        localStorage.getItem(SESSION_KEY) || '[]'
      );

      const tasks = JSON.parse(
        localStorage.getItem(TASK_KEY) || '[]'
      );

      const safeSessions = Array.isArray(sessions) ? sessions : [];
      const safeTasks = Array.isArray(tasks) ? tasks : [];

      const completedTasks = safeTasks.filter(
        task => task.completed
      ).length;

      const totalMinutes = safeSessions.reduce(
        (total, session) => total + Number(session.duration || 0),
        0
      );

      setSessionCount(safeSessions.length);
      setTaskCount(completedTasks);
      setFocusMinutes(totalMinutes);

      const unlocked = [];

      if (safeSessions.length >= 1) unlocked.push('first-session');
      if (safeSessions.length >= 5) unlocked.push('five-sessions');
      if (safeSessions.length >= 20) unlocked.push('twenty-sessions');
      if (safeSessions.length >= 50) unlocked.push('fifty-sessions');

      if (completedTasks >= 1) unlocked.push('first-task');
      if (completedTasks >= 10) unlocked.push('ten-tasks');

      if (totalMinutes >= 300) unlocked.push('five-hours');

      setEarnedBadges(unlocked);
      localStorage.setItem(BADGE_KEY, JSON.stringify(unlocked));
    } catch (error) {
      console.error('Could not load achievements:', error);
    }
  }

  useEffect(() => {
    loadAchievements();
  }, []);

  const progress = Math.round(
    (earnedBadges.length / badgeList.length) * 100
  );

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
        gap: '12px'
      }}>
        <div>
          <h2 style={{ color: '#39256b', marginBottom: '5px' }}>
            <Trophy
              size={25}
              style={{ verticalAlign: 'middle', marginRight: '8px' }}
            />
            Study Achievements
          </h2>
          <p style={{ color: '#777', marginTop: 0 }}>
            Celebrate your learning milestones.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAchievements}
          style={{
            background: '#6c4bd3',
            color: 'white',
            border: 'none',
            padding: '10px 15px',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '14px',
        margin: '20px 0'
      }}>
        <Stat label="Focus Sessions" value={sessionCount} />
        <Stat label="Completed Tasks" value={taskCount} />
        <Stat label="Focus Minutes" value={focusMinutes} />
        <Stat label="Badges Earned" value={`${earnedBadges.length}/${badgeList.length}`} />
      </div>

      <div style={{
        background: 'white',
        padding: '18px',
        borderRadius: '12px',
        marginBottom: '22px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '10px'
        }}>
          <strong style={{ color: '#39256b' }}>
            Achievement Progress
          </strong>
          <strong style={{ color: '#6c4bd3' }}>
            {progress}%
          </strong>
        </div>

        <div style={{
          height: '12px',
          background: '#eee',
          borderRadius: '20px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${progress}%`,
            height: '100%',
            background: '#6c4bd3',
            transition: 'width 0.3s'
          }} />
        </div>
      </div>

      <h3 style={{ color: '#39256b' }}>Your Badges</h3>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '15px'
      }}>
        {badgeList.map(badge => {
          const unlocked = earnedBadges.includes(badge.id);
          const Icon = unlocked ? iconMap[badge.icon] : Lock;

          return (
            <div
              key={badge.id}
              style={{
                background: unlocked ? '#fff' : '#f0eef5',
                padding: '20px',
                borderRadius: '12px',
                textAlign: 'center',
                border: unlocked
                  ? '1px solid #e5d9ff'
                  : '1px dashed #ccc',
                opacity: unlocked ? 1 : 0.7
              }}
            >
              <div style={{
                width: '58px',
                height: '58px',
                borderRadius: '50%',
                background: unlocked ? '#eee6ff' : '#e2e0e7',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                margin: '0 auto 12px',
                color: unlocked ? '#6c4bd3' : '#888'
              }}>
                <Icon size={28} />
              </div>

              <h3 style={{
                color: '#39256b',
                margin: '5px 0'
              }}>
                {badge.title}
              </h3>

              <p style={{
                color: '#777',
                fontSize: '13px'
              }}>
                {badge.description}
              </p>

              <small style={{
                color: unlocked ? '#219653' : '#888',
                fontWeight: 'bold'
              }}>
                {unlocked ? '✓ Unlocked' : badge.requirement}
              </small>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{
      background: 'white',
      padding: '17px',
      borderRadius: '12px',
      textAlign: 'center'
    }}>
      <h2 style={{ color: '#6c4bd3', margin: 0 }}>{value}</h2>
      <p style={{ color: '#777', marginBottom: 0 }}>{label}</p>
    </div>
  );
}
