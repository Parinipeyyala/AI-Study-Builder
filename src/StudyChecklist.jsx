
import React, { useEffect, useState } from 'react';
import {
  CheckCircle,
  Circle,
  Plus,
  Trash2,
  ListChecks,
  RotateCcw
} from 'lucide-react';

const STORAGE_KEY = 'studybuilder-daily-checklist';

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function StudyChecklist() {
  const [items, setItems] = useState([]);
  const [activity, setActivity] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '{}'
      );

      if (saved.date === getToday() && Array.isArray(saved.items)) {
        setItems(saved.items);
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        date: getToday(),
        items
      })
    );
  }, [items]);

  const addActivity = () => {
    if (!activity.trim()) return;

    setItems(previous => [
      ...previous,
      {
        id: Date.now(),
        title: activity.trim(),
        completed: false
      }
    ]);

    setActivity('');
  };

  const toggleActivity = (id) => {
    setItems(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  const deleteActivity = (id) => {
    setItems(previous =>
      previous.filter(item => item.id !== id)
    );
  };

  const completed = items.filter(item => item.completed).length;
  const percentage = items.length
    ? Math.round((completed / items.length) * 100)
    : 0;

  const resetChecklist = () => {
    if (window.confirm('Clear all activities from today?')) {
      setItems([]);
    }
  };

  return (
    <div style={{
      background: '#fff',
      padding: '24px',
      borderRadius: '16px',
      marginTop: '20px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
      color: '#29243d'
    }}>
      <h2 style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <ListChecks color="#7655d8" />
        Daily Study Checklist
      </h2>

      <p style={{ color: '#888' }}>
        {new Date().toLocaleDateString()}
      </p>

      <div style={{
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        margin: '20px 0'
      }}>
        <input
          value={activity}
          onChange={event => setActivity(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') addActivity();
          }}
          placeholder="Enter a study activity..."
          style={{
            flex: 1,
            minWidth: '180px',
            padding: '12px',
            border: '1px solid #ddd5f2',
            borderRadius: '8px'
          }}
        />

        <button
          onClick={addActivity}
          style={{
            background: '#7655d8',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <Plus size={17} /> Add
        </button>
      </div>

      <div style={{
        background: '#f3efff',
        padding: '15px',
        borderRadius: '10px',
        marginBottom: '18px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '10px'
        }}>
          <strong>Today's Progress</strong>
          <strong>{percentage}%</strong>
        </div>

        <div style={{
          height: '10px',
          background: '#ddd5f2',
          borderRadius: '10px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${percentage}%`,
            height: '100%',
            background: '#7655d8',
            transition: 'width 0.3s'
          }} />
        </div>

        <p style={{ marginBottom: 0, color: '#777' }}>
          {completed} of {items.length} activities completed
        </p>
      </div>

      {items.length === 0 ? (
        <p style={{
          textAlign: 'center',
          color: '#999',
          padding: '20px'
        }}>
          No activities yet. Add your first study activity!
        </p>
      ) : (
        items.map(item => (
          <div key={item.id} style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '13px',
            borderBottom: '1px solid #eee',
            background: item.completed ? '#f5fff8' : '#fff'
          }}>
            <button
              onClick={() => toggleActivity(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                flex: 1,
                textAlign: 'left',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: '#29243d'
              }}
            >
              {item.completed
                ? <CheckCircle color="#2eaa68" />
                : <Circle color="#999" />
              }

              <span style={{
                textDecoration: item.completed ? 'line-through' : 'none',
                color: item.completed ? '#999' : '#29243d'
              }}>
                {item.title}
              </span>
            </button>

            <button
              onClick={() => deleteActivity(item.id)}
              title="Delete activity"
              style={{
                border: 'none',
                background: 'transparent',
                color: '#d9534f',
                cursor: 'pointer'
              }}
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))
      )}

      <button
        onClick={resetChecklist}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          marginTop: '18px',
          padding: '9px 13px',
          border: '1px solid #ddd',
          borderRadius: '8px',
          background: '#fff',
          cursor: 'pointer',
          color: '#666'
        }}
      >
        <RotateCcw size={16} /> Reset Checklist
      </button>
    </div>
  );
}
