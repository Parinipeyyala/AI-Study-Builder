
import React, { useEffect, useState } from 'react';
import {
  GraduationCap, Plus, Trash2, Target, CalendarDays,
  CheckCircle, BookOpen
} from 'lucide-react';

const STORAGE_KEY = 'studybuilder-exam-preparation';

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function ExamPreparationDashboard() {
  const [subjects, setSubjects] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]'
      );
    } catch {
      return [];
    }
  });

  const [subjectName, setSubjectName] = useState('');
  const [examDate, setExamDate] = useState('');
  const [topicInput, setTopicInput] = useState({});

  const [plannerDates, setPlannerDates] = useState({});
  const [plannerHours, setPlannerHours] = useState({});
  const [plannerNotice, setPlannerNotice] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
  }, [subjects]);

  function addSubject(e) {
    e.preventDefault();

    if (!subjectName.trim() || !examDate) return;

    const newSubject = {
      id: Date.now(),
      name: subjectName.trim(),
      examDate,
      topics: []
    };

    setSubjects(previous => [...previous, newSubject]);
    setSubjectName('');
    setExamDate('');
  }

  function addTopic(subjectId) {
    const value = (topicInput[subjectId] || '').trim();

    if (!value) return;

    setSubjects(previous =>
      previous.map(subject =>
        subject.id === subjectId
          ? {
              ...subject,
              topics: [
                ...subject.topics,
                {
                  id: Date.now() + Math.random(),
                  name: value,
                  completed: false
                }
              ]
            }
          : subject
      )
    );

    setTopicInput(previous => ({
      ...previous,
      [subjectId]: ''
    }));
  }

  function toggleTopic(subjectId, topicId) {
    setSubjects(previous =>
      previous.map(subject =>
        subject.id === subjectId
          ? {
              ...subject,
              topics: subject.topics.map(topic =>
                topic.id === topicId
                  ? { ...topic, completed: !topic.completed }
                  : topic
              )
            }
          : subject
      )
    );
  }

  function deleteSubject(id) {
    setSubjects(previous =>
      previous.filter(subject => subject.id !== id)
    );
  }

  function addToStudyPlanner(subject, topic) {
    const studyDate = plannerDates[subject.id] || getToday();
    const hours = plannerHours[subject.id] || '1';

    let tasks = [];

    try {
      tasks = JSON.parse(
        localStorage.getItem('studybuilder-tasks') || '[]'
      );
    } catch {
      tasks = [];
    }

    const alreadyExists = tasks.some(task =>
      task.subject === subject.name &&
      task.topic === topic.name &&
      task.date === studyDate
    );

    if (alreadyExists) {
      setPlannerNotice(
        'This topic is already in your Study Planner for that date.'
      );
      return;
    }

    const newTask = {
      id: Date.now() + Math.random(),
      subject: subject.name,
      topic: topic.name,
      date: studyDate,
      hours,
      done: false,
      source: 'exam-dashboard'
    };

    localStorage.setItem(
      'studybuilder-tasks',
      JSON.stringify([...tasks, newTask])
    );

    window.dispatchEvent(
      new Event('studybuilder-tasks-updated')
    );

    setPlannerNotice(
      `${topic.name} added to your Study Planner!`
    );
  }

  const totalTopics = subjects.reduce(
    (total, subject) => total + subject.topics.length,
    0
  );

  const completedTopics = subjects.reduce(
    (total, subject) =>
      total + subject.topics.filter(topic => topic.completed).length,
    0
  );

  const overallProgress = totalTopics
    ? Math.round((completedTopics / totalTopics) * 100)
    : 0;

  const upcomingExams = [...subjects].sort(
    (a, b) => a.examDate.localeCompare(b.examDate)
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
        <GraduationCap size={25} /> Exam Preparation Dashboard
      </h2>

      <p style={{ color: '#888' }}>
        Organize your subjects and track your syllabus completion.
      </p>

      <form onSubmit={addSubject} style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 10,
        marginTop: 20
      }}>
        <input
          placeholder="Subject name"
          value={subjectName}
          onChange={e => setSubjectName(e.target.value)}
          required
          style={{
            padding: 12,
            border: '1px solid #ddd',
            borderRadius: 8
          }}
        />

        <input
          type="date"
          value={examDate}
          onChange={e => setExamDate(e.target.value)}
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
          <Plus size={16} /> Add Subject
        </button>
      </form>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: 12,
        marginTop: 22
      }}>
        <div style={{
          background: '#f4f0ff',
          padding: 16,
          borderRadius: 10
        }}>
          <BookOpen color="#6956e8" />
          <h2>{subjects.length}</h2>
          <p>Subjects</p>
        </div>

        <div style={{
          background: '#eaf8f0',
          padding: 16,
          borderRadius: 10
        }}>
          <CheckCircle color="#239b62" />
          <h2>{completedTopics}/{totalTopics}</h2>
          <p>Topics Completed</p>
        </div>

        <div style={{
          background: '#fff3e8',
          padding: 16,
          borderRadius: 10
        }}>
          <Target color="#d98b32" />
          <h2>{overallProgress}%</h2>
          <p>Overall Progress</p>
        </div>
      </div>

      <div style={{
        background: '#eeeaf8',
        height: 12,
        borderRadius: 20,
        overflow: 'hidden',
        marginTop: 22
      }}>
        <div style={{
          width: `${overallProgress}%`,
          height: '100%',
          background: '#6956e8',
          transition: 'width 0.3s'
        }} />
      </div>

      <h3 style={{ marginTop: 25 }}>My Subjects</h3>

      {subjects.length === 0 ? (
        <p style={{ color: '#888' }}>
          No subjects added yet. Add your first subject!
        </p>
      ) : (
        subjects.map(subject => {
          const completed = subject.topics.filter(
            topic => topic.completed
          ).length;

          const progress = subject.topics.length
            ? Math.round(
                (completed / subject.topics.length) * 100
              )
            : 0;

          return (
            <div key={subject.id} style={{
              border: '1px solid #eee',
              padding: 16,
              borderRadius: 12,
              marginTop: 15
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 10
              }}>
                <div>
                  <h3>{subject.name}</h3>
                  <p style={{ color: '#888' }}>
                    <CalendarDays size={14} /> Exam: {subject.examDate}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => deleteSubject(subject.id)}
                  aria-label="Delete subject"
                  style={{
                    background: 'transparent',
                    border: 0,
                    color: '#d44',
                    cursor: 'pointer'
                  }}
                >
                  <Trash2 />
                </button>
              </div>

              <p>{progress}% syllabus completed</p>

              <div style={{
                height: 8,
                background: '#eeeaf8',
                borderRadius: 20,
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: '#6956e8'
                }} />
              </div>

              <div style={{
                display: 'flex',
                gap: 8,
                marginTop: 15
              }}>
                <input
                  value={topicInput[subject.id] || ''}
                  onChange={e => setTopicInput(previous => ({
                    ...previous,
                    [subject.id]: e.target.value
                  }))}
                  placeholder="Add syllabus topic"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: 10,
                    border: '1px solid #ddd',
                    borderRadius: 8
                  }}
                />

                <button
                  type="button"
                  onClick={() => addTopic(subject.id)}
                  style={{
                    background: '#6956e8',
                    color: '#fff',
                    border: 0,
                    borderRadius: 8,
                    padding: 10,
                    cursor: 'pointer'
                  }}
                >
                  Add
                </button>
              </div>

              <div style={{
                display: 'flex',
                gap: 10,
                flexWrap: 'wrap',
                marginTop: 12
              }}>
                <div style={{ flex: 1, minWidth: 150 }}>
                  <label>Study date</label>
                  <input
                    type="date"
                    min={getToday()}
                    value={plannerDates[subject.id] || getToday()}
                    onChange={e => setPlannerDates(previous => ({
                      ...previous,
                      [subject.id]: e.target.value
                    }))}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: 9,
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      marginTop: 5
                    }}
                  />
                </div>

                <div style={{ minWidth: 130 }}>
                  <label>Study duration</label>
                  <select
                    value={plannerHours[subject.id] || '1'}
                    onChange={e => setPlannerHours(previous => ({
                      ...previous,
                      [subject.id]: e.target.value
                    }))}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: 9,
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      marginTop: 5
                    }}
                  >
                    <option value="0.5">30 minutes</option>
                    <option value="1">1 hour</option>
                    <option value="1.5">1.5 hours</option>
                    <option value="2">2 hours</option>
                    <option value="3">3 hours</option>
                  </select>
                </div>
              </div>

              {subject.topics.map(topic => (
                <div
                  key={topic.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                    marginTop: 12
                  }}
                >
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                    cursor: 'pointer',
                    flex: 1
                  }}>
                    <input
                      type="checkbox"
                      checked={topic.completed}
                      onChange={() => toggleTopic(subject.id, topic.id)}
                    />

                    <span style={{
                      textDecoration: topic.completed
                        ? 'line-through'
                        : 'none',
                      color: topic.completed ? '#999' : '#30245c'
                    }}>
                      {topic.name}
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => addToStudyPlanner(subject, topic)}
                    style={{
                      background: '#eeeaff',
                      color: '#5945cf',
                      border: '1px solid #d9d0ff',
                      borderRadius: 7,
                      padding: '7px 10px',
                      cursor: 'pointer'
                    }}
                  >
                    <CalendarDays size={14} /> Add to Study Planner
                  </button>
                </div>
              ))}
            </div>
          );
        })
      )}

      {plannerNotice && (
        <p
          role="status"
          style={{
            color: '#5945cf',
            background: '#f4f0ff',
            padding: 10,
            borderRadius: 8,
            marginTop: 15
          }}
        >
          {plannerNotice}
        </p>
      )}

      <h3 style={{ marginTop: 25 }}>
        <CalendarDays size={18} /> Upcoming Exams
      </h3>

      {upcomingExams.length === 0 ? (
        <p style={{ color: '#888' }}>No exams added yet.</p>
      ) : (
        upcomingExams.map(subject => (
          <p key={subject.id}>
            📅 {subject.name} — {subject.examDate}
          </p>
        ))
      )}
    </section>
  );
}
