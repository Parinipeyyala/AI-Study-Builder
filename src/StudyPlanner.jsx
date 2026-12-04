
import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Target
} from 'lucide-react';

export default function StudyPlanner() {
  const [tasks, setTasks] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('studybuilder-tasks') || '[]');
  } catch {
    return [];
  }
});

useEffect(() => {
  localStorage.setItem('studybuilder-tasks', JSON.stringify(tasks));
}, [tasks]);
useEffect(() => {
  function handleTasksUpdate() {
    try {
      const updatedTasks = JSON.parse(
        localStorage.getItem('studybuilder-tasks') || '[]'
      );

      setTasks(updatedTasks);
    } catch {
      setTasks([]);
    }
  }

  window.addEventListener(
    'studybuilder-tasks-updated',
    handleTasksUpdate
  );

  return () => {
    window.removeEventListener(
      'studybuilder-tasks-updated',
      handleTasksUpdate
    );
  };
}, []);
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(
    new Date().toLocaleDateString('en-CA')
  );
  const [hours, setHours] = useState('1');
  const [notice, setNotice] = useState('');

  const completed = tasks.filter(task => task.done).length;
  const totalMinutes = tasks
    .filter(task => task.done)
    .reduce((total, task) => total + Number(task.hours) * 60, 0);

  function addTask(event) {
    event.preventDefault();

    if (!subject.trim() || !topic.trim() || !date) {
      setNotice('Please complete all fields.');
      return;
    }

    setTasks(previous => [
      ...previous,
      {
  id: Date.now() + Math.random(),
  subject: subject.trim(),
  topic: topic.trim(),
  date,
  hours,
  done: false,
  source: 'study-planner'
}
    ]);

    setSubject('');
    setTopic('');
    setNotice('Study task added successfully!');
  }

  function toggleTask(id) {
    setTasks(previous =>
      previous.map(task =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
    setNotice('');
  }

  function deleteTask(id) {
    setTasks(previous => previous.filter(task => task.id !== id));
    setNotice('Study task removed.');
  }

  const sortedTasks = [...tasks].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <section className="section study-planner" id="planner">
      <div className="section-heading">
        <div>
          <h2><CalendarDays size={23} /> Smart Study Planner</h2>
          <p>Plan your revision, organize subjects, and reach your goals.</p>
        </div>
      </div>

      <div className="planner-stats">
        <div className="planner-stat">
          <span className="planner-stat-icon"><Target size={21} /></span>
          <div>
            <p>Total tasks</p>
            <h3>{tasks.length}</h3>
          </div>
        </div>

        <div className="planner-stat">
          <span className="planner-stat-icon"><CheckCircle2 size={21} /></span>
          <div>
            <p>Completed</p>
            <h3>{completed} / {tasks.length}</h3>
          </div>
        </div>

        <div className="planner-stat">
          <span className="planner-stat-icon"><Clock size={21} /></span>
          <div>
            <p>Study time completed</p>
            <h3>{Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m</h3>
          </div>
        </div>
      </div>

      <form className="planner-form" onSubmit={addTask}>
        <h3>Add a study session</h3>

        <label htmlFor="planner-subject">Subject</label>
        <input
          id="planner-subject"
          value={subject}
          onChange={event => setSubject(event.target.value)}
          placeholder="e.g. Data Structures"
          maxLength={80}
          required
        />

        <label htmlFor="planner-topic">Topic or task</label>
        <input
          id="planner-topic"
          value={topic}
          onChange={event => setTopic(event.target.value)}
          placeholder="e.g. Practice sorting algorithms"
          maxLength={150}
          required
        />

        <div className="planner-form-row">
          <div>
            <label htmlFor="planner-date">Study date</label>
            <input
              id="planner-date"
              type="date"
              value={date}
              onChange={event => setDate(event.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="planner-hours">Planned duration</label>
            <select
              id="planner-hours"
              value={hours}
              onChange={event => setHours(event.target.value)}
            >
              <option value="0.5">30 minutes</option>
              <option value="1">1 hour</option>
              <option value="1.5">1.5 hours</option>
              <option value="2">2 hours</option>
              <option value="3">3 hours</option>
            </select>
          </div>
        </div>

        <button type="submit" className="planner-add-button">
          <Plus size={18} /> Add to my plan
        </button>

        {notice && <p className="planner-notice" role="status">{notice}</p>}
      </form>

      <div className="planner-task-heading">
        <div>
          <h3>My study schedule</h3>
          <p>Tick a task when you finish studying.</p>
        </div>
        <span>{completed} completed</span>
      </div>

      {tasks.length > 0 && (
        <div className="planner-progress">
          <div style={{ width: `${(completed / tasks.length) * 100}%` }} />
        </div>
      )}

      {sortedTasks.length === 0 ? (
        <div className="planner-empty">
          <CalendarDays size={34} />
          <h3>Your schedule starts here</h3>
          <p>Add your first study session using the form above.</p>
        </div>
      ) : (
        <div className="planner-task-list">
          {sortedTasks.map(task => (
            <article
              className={`planner-task ${task.done ? 'task-complete' : ''}`}
              key={task.id}
            >
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggleTask(task.id)}
                aria-label={`Mark ${task.topic} as completed`}
              />

              <div className="planner-task-info">
                <h4>{task.topic}</h4>
                <p>{task.subject}</p>
                <span>
                  <CalendarDays size={14} />
                  {task.date} · {task.hours} hour(s)
                </span>
              </div>

              <button
                type="button"
                className="planner-delete"
                onClick={() => deleteTask(task.id)}
                aria-label={`Delete ${task.topic}`}
                title="Delete task"
              >
                <Trash2 size={17} />
              </button>
            </article>
          ))}
        </div>
      )}

      <p className="planner-demo-note">
  Free demo mode: your study tasks are saved in this browser using localStorage.
</p>
    </section>
  );
}
