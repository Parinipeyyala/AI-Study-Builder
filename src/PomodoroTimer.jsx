
import React, { useEffect, useState } from 'react';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  BookOpen,
  Settings
} from 'lucide-react';

export default function PomodoroTimer() {
  const [durations, setDurations] = useState({
    study: 25,
    shortBreak: 5,
    longBreak: 15
  });

  const [mode, setMode] = useState('study');
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  const modeNames = {
    study: 'Focus Time',
    shortBreak: 'Short Break',
    longBreak: 'Long Break'
  };

  function playSound() {
    try {
      const AudioContext =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContext) return;

      const audio = new AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();

      oscillator.connect(gain);
      gain.connect(audio.destination);

      oscillator.frequency.value = 800;
      gain.gain.value = 0.15;

      oscillator.start();
      oscillator.stop(audio.currentTime + 0.5);
      oscillator.onended = () => audio.close();
    } catch (error) {
      console.log('Sound alert unavailable.');
    }
  }

  function changeMode(newMode) {
    setRunning(false);
    setMode(newMode);
    setSeconds(durations[newMode] * 60);
  }

  function finishSession() {
    playSound();

    if (mode === 'study') {
      const completed = sessions + 1;

      setSessions(completed);

      // Save completed focus session only once.
      const history = JSON.parse(
        localStorage.getItem('studybuilder-session-history') || '[]'
      );

      history.unshift({
        id: Date.now(),
        date: new Date().toISOString(),
        duration: durations.study,
        type: 'Focus Session'
      });

      localStorage.setItem(
        'studybuilder-session-history',
        JSON.stringify(history)
      );

      // Every fourth focus session gets a long break.
      const nextMode = completed % 4 === 0
        ? 'longBreak'
        : 'shortBreak';

      setMode(nextMode);
      setSeconds(durations[nextMode] * 60);
    } else {
      // After a break, return to study mode.
      setMode('study');
      setSeconds(durations.study * 60);
    }
  }

  useEffect(() => {
    if (!running) return;

    const timer = setInterval(() => {
      setSeconds(previous => {
        if (previous <= 1) {
          clearInterval(timer);
          setRunning(false);
          finishSession();
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running, mode, durations, sessions]);

  function resetTimer() {
    setRunning(false);
    setSeconds(durations[mode] * 60);
  }

  function saveSettings() {
    const valid = Object.values(durations).every(
      value =>
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 180
    );

    if (!valid) {
      alert('Enter durations between 1 and 180 minutes.');
      return;
    }

    setRunning(false);
    setSeconds(durations[mode] * 60);
    setShowSettings(false);
  }

  function formatTime(value) {
    const minutes = Math.floor(value / 60);
    const secs = value % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      secs
    ).padStart(2, '0')}`;
  }

  const totalSeconds = durations[mode] * 60;

  const progress = totalSeconds > 0
    ? ((totalSeconds - seconds) / totalSeconds) * 100
    : 0;

  return (
    <section style={{
      background: '#fff',
      padding: 25,
      borderRadius: 18,
      marginTop: 24,
      textAlign: 'center',
      boxShadow: '0 4px 18px rgba(40,30,80,0.06)'
    }}>
      <h2 style={{ color: '#30245c' }}>
        <Clock size={23} /> Pomodoro Focus Timer
      </h2>

      <p style={{ color: '#888' }}>
        Focus, take breaks and build better study habits.
      </p>

      <button
        onClick={() => setShowSettings(!showSettings)}
        style={{
          border: 0,
          background: '#f1edff',
          color: '#6956e8',
          padding: 10,
          borderRadius: 8,
          cursor: 'pointer'
        }}
      >
        <Settings size={16} /> Timer Settings
      </button>

      {showSettings && (
        <div style={{
          background: '#f8f7ff',
          padding: 18,
          borderRadius: 12,
          marginTop: 16
        }}>
          {[
            ['study', 'Study Minutes'],
            ['shortBreak', 'Short Break Minutes'],
            ['longBreak', 'Long Break Minutes']
          ].map(([key, label]) => (
            <label key={key} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              margin: '12px 0',
              gap: 12
            }}>
              {label}

              <input
                type="number"
                min="1"
                max="180"
                value={durations[key]}
                onChange={event => setDurations(previous => ({
                  ...previous,
                  [key]: Number(event.target.value)
                }))}
                style={{ width: 75, padding: 8 }}
              />
            </label>
          ))}

          <button onClick={saveSettings}>
            Save Settings
          </button>
        </div>
      )}

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 10,
        marginTop: 22
      }}>
        <button onClick={() => changeMode('study')}>
          <BookOpen size={15} /> Study
        </button>

        <button onClick={() => changeMode('shortBreak')}>
          <Coffee size={15} /> Short Break
        </button>

        <button onClick={() => changeMode('longBreak')}>
          <Coffee size={15} /> Long Break
        </button>
      </div>

      <div style={{
        width: 230,
        height: 230,
        borderRadius: '50%',
        border: '10px solid #eeeaf8',
        borderTopColor: '#6956e8',
        margin: '30px auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#faf9ff'
      }}>
        <h3 style={{ color: '#6956e8' }}>
          {modeNames[mode]}
        </h3>

        <h1 style={{
          fontSize: 48,
          color: '#30245c',
          margin: 8
        }}>
          {formatTime(seconds)}
        </h1>

        <p style={{ color: '#888', fontSize: 12 }}>
          {Math.round(progress)}% completed
        </p>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 12
      }}>
        <button
          onClick={() => setRunning(!running)}
          disabled={seconds === 0}
          style={{
            background: '#6956e8',
            color: '#fff',
            border: 0,
            padding: '12px 22px',
            borderRadius: 9,
            cursor: 'pointer'
          }}
        >
          {running ? <Pause size={17} /> : <Play size={17} />}
          {running ? ' Pause' : ' Start'}
        </button>

        <button
          onClick={resetTimer}
          style={{
            background: '#eeeaf8',
            color: '#5141c5',
            border: 0,
            padding: '12px 18px',
            borderRadius: 9,
            cursor: 'pointer'
          }}
        >
          <RotateCcw size={17} /> Reset
        </button>
      </div>

      <div style={{
        marginTop: 24,
        padding: 15,
        background: '#f8f7ff',
        borderRadius: 12
      }}>
        <h3>Completed Focus Sessions: {sessions}</h3>

        <p style={{ color: '#888', fontSize: 13 }}>
          After four focus sessions, you will get a long break.
        </p>
      </div>

      {seconds === 0 && (
        <h3 style={{ color: '#21965b' }}>
          Session completed! Your next session is ready.
        </h3>
      )}
    </section>
  );
}
