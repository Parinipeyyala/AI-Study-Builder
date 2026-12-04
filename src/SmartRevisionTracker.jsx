
import React, { useEffect, useState } from 'react';
import { BookOpen, CalendarDays, CheckCircle, Plus, Trash2 } from 'lucide-react';

const STORAGE_KEY = 'studybuilder-revision-topics';

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function SmartRevisionTracker() {
  const [topics, setTopics] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]'
      );
    } catch {
      return [];
    }
  });

  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
  }, [topics]);

  function addTopic(e) {
    e.preventDefault();

    if (!subject.trim() || !topic.trim()) return;

    const newTopic = {
      id: Date.now(),
      subject: subject.trim(),
      topic: topic.trim(),
      nextReview: getToday(),
      revisionCount: 0,
      createdAt: getToday()
    };

    setTopics(previous => [...previous, newTopic]);
    setSubject('');
    setTopic('');
  }

  function markReviewed(id) {
    const intervals = [1, 3, 7, 14, 30];

    setTopics(previous =>
      previous.map(item => {
        if (item.id !== id) return item;

        const nextCount = item.revisionCount + 1;
        const interval = intervals[
          Math.min(nextCount - 1, intervals.length - 1)
        ];

        return {
          ...item,
          revisionCount: nextCount,
          nextReview: addDays(getToday(), interval)
        };
      })
    );
  }

  function deleteTopic(id) {
    setTopics(previous =>
      previous.filter(item => item.id !== id)
    );
  }

  const today = getToday();

  const dueTopics = topics.filter(
    item => item.nextReview <= today
  );

  const upcomingTopics = topics.filter(
    item => item.nextReview > today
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
        <BookOpen size={23} /> Smart Revision Tracker
      </h2>

      <p style={{ color: '#888' }}>
        Revise topics regularly and improve your memory.
      </p>

      <form onSubmit={addTopic} style={{
        display: 'grid',
        gap: 12,
        marginTop: 20
      }}>
        <input
          value={subject}
          onChange={e => setSubject(e.target.value)}
          placeholder="Enter subject (e.g. Java)"
          required
          style={{
            padding: 12,
            border: '1px solid #ddd',
            borderRadius: 8
          }}
        />

        <input
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="Enter topic (e.g. Inheritance)"
          required
          style={{
            padding: 12,
            border: '1px solid #ddd',
            borderRadius: 8
          }}
        />

        <button type="submit" style={{
          background: '#6956e8',
          color: '#fff',
          border: 0,
          borderRadius: 8,
          padding: 12,
          cursor: 'pointer'
        }}>
          <Plus size={16} /> Add Revision Topic
        </button>
      </form>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: 12,
        marginTop: 22
      }}>
        <div style={{ background: '#f4f0ff', padding: 15, borderRadius: 10 }}>
          <h2>{topics.length}</h2>
          <p>Total Topics</p>
        </div>

        <div style={{ background: '#fff3e8', padding: 15, borderRadius: 10 }}>
          <h2>{dueTopics.length}</h2>
          <p>Due Today</p>
        </div>

        <div style={{ background: '#eaf8f0', padding: 15, borderRadius: 10 }}>
          <h2>{upcomingTopics.length}</h2>
          <p>Upcoming</p>
        </div>
      </div>

      <h3 style={{ marginTop: 25 }}>
        <CalendarDays size={18} /> Topics to Revise
      </h3>

      {dueTopics.length === 0 ? (
        <p style={{ color: '#888' }}>
          No revision topics are due today. Add a topic to get started!
        </p>
      ) : (
        dueTopics.map(item => (
          <div key={item.id} style={{
            background: '#fff8ed',
            padding: 15,
            borderRadius: 10,
            marginTop: 12
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 10
            }}>
              <div>
                <strong>{item.topic}</strong>
                <p style={{ color: '#777', margin: '5px 0' }}>
                  {item.subject}
                </p>
                <small>
                  Revised {item.revisionCount} times
                </small>
              </div>

              <button
                type="button"
                onClick={() => deleteTopic(item.id)}
                aria-label="Delete topic"
                style={{
                  border: 0,
                  background: 'transparent',
                  color: '#d44',
                  cursor: 'pointer'
                }}
              >
                <Trash2 size={18} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => markReviewed(item.id)}
              style={{
                marginTop: 12,
                background: '#6956e8',
                color: '#fff',
                border: 0,
                padding: 10,
                borderRadius: 8,
                cursor: 'pointer'
              }}
            >
              <CheckCircle size={16} /> Mark as Revised
            </button>
          </div>
        ))
      )}

      <h3 style={{ marginTop: 25 }}>Upcoming Revisions</h3>

      {upcomingTopics.length === 0 ? (
        <p style={{ color: '#888' }}>No upcoming revisions.</p>
      ) : (
        upcomingTopics.map(item => (
          <div key={item.id} style={{
            padding: 12,
            background: '#f8f7ff',
            borderRadius: 9,
            marginTop: 10
          }}>
            <strong>{item.topic}</strong>
            <p style={{ color: '#777', margin: '5px 0' }}>
              {item.subject} · Next revision: {item.nextReview}
            </p>
          </div>
        ))
      )}
    </section>
  );
}
