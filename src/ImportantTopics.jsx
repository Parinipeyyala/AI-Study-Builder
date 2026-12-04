
import React, { useEffect, useState } from 'react';
import {
  Star, Plus, Trash2, BookMarked, CheckCircle
} from 'lucide-react';

const STORAGE_KEY = 'studybuilder-important-topics';

export default function ImportantTopics() {
  const [topics, setTopics] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [priority, setPriority] = useState('High');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
  }, [topics]);

  function addTopic() {
    if (!subject.trim() || !topic.trim()) {
      alert('Enter both subject and topic.');
      return;
    }

    setTopics(previous => [{
      id: `${Date.now()}-${Math.random()}`,
      subject: subject.trim(),
      topic: topic.trim(),
      priority,
      revised: false
    }, ...previous]);

    setSubject('');
    setTopic('');
    setPriority('High');
  }

  function toggleRevised(id) {
    setTopics(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, revised: !item.revised }
          : item
      )
    );
  }

  function deleteTopic(id) {
    setTopics(previous =>
      previous.filter(item => item.id !== id)
    );
  }

  const completed = topics.filter(item => item.revised).length;

  return (
    <section style={{
      background: '#fff',
      padding: 24,
      borderRadius: 16,
      marginTop: 24,
      boxShadow: '0 4px 18px rgba(40,30,80,0.06)'
    }}>
      <h2 style={{ color: '#30245c' }}>
        <BookMarked size={23} /> Important Topics & Bookmarks
      </h2>

      <p style={{ color: '#888', fontSize: 13 }}>
        Save important exam topics and track your revision.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 12,
        marginTop: 20
      }}>
        <input
          placeholder="Subject (e.g. Java)"
          value={subject}
          onChange={e => setSubject(e.target.value)}
        />

        <input
          placeholder="Important topic"
          value={topic}
          onChange={e => setTopic(e.target.value)}
        />

        <select
          value={priority}
          onChange={e => setPriority(e.target.value)}
        >
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
      </div>

      <button
        onClick={addTopic}
        style={{
          background: '#6956e8',
          color: '#fff',
          border: 0,
          padding: '11px 18px',
          borderRadius: 8,
          marginTop: 14,
          cursor: 'pointer'
        }}
      >
        <Plus size={16} /> Add Important Topic
      </button>

      <div style={{
        marginTop: 22,
        padding: 15,
        background: '#f8f7ff',
        borderRadius: 10
      }}>
        <strong>Revision Progress</strong>
        <p>{completed} of {topics.length} topics revised</p>

        <div style={{
          height: 10,
          background: '#e5e0f5',
          borderRadius: 20,
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${topics.length ? completed / topics.length * 100 : 0}%`,
            height: '100%',
            background: '#6956e8'
          }} />
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        {topics.map(item => (
          <div key={item.id} style={{
            padding: 15,
            border: '1px solid #eeeaf8',
            borderRadius: 10,
            marginTop: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12
          }}>
            <div>
              <strong>{item.topic}</strong>
              <p style={{ color: '#888', fontSize: 13, margin: '5px 0' }}>
                {item.subject}
              </p>

              <span style={{
                color: item.priority === 'High'
                  ? '#d64545'
                  : item.priority === 'Medium'
                    ? '#d58a20'
                    : '#21965b',
                fontSize: 12
              }}>
                <Star size={13} /> {item.priority} Priority
              </span>

              <p style={{
                color: item.revised ? '#21965b' : '#888',
                fontSize: 12
              }}>
                {item.revised ? 'Revised' : 'Not revised yet'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => toggleRevised(item.id)}
                title="Toggle revision status"
                style={{
                  border: 0,
                  padding: 9,
                  borderRadius: 7,
                  background: '#eaf8f0',
                  cursor: 'pointer'
                }}
              >
                <CheckCircle color="#21965b" size={17} />
              </button>

              <button
                onClick={() => deleteTopic(item.id)}
                title="Delete topic"
                style={{
                  border: 0,
                  padding: 9,
                  borderRadius: 7,
                  background: '#fff0f0',
                  cursor: 'pointer'
                }}
              >
                <Trash2 color="#d64545" size={17} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {topics.length === 0 && (
        <p style={{ textAlign: 'center', color: '#888', marginTop: 25 }}>
          No important topics saved yet.
        </p>
      )}
    </section>
  );
}
