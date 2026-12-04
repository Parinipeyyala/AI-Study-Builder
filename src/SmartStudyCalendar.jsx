
import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const TASK_KEY = 'studybuilder-tasks';
const REVISION_KEY = 'studybuilder-revision-topics';

function getLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

export default function SmartStudyCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(
    getLocalDate(new Date())
  );

  const [tasks, setTasks] = useState(() => readStorage(TASK_KEY));
  const [revisions, setRevisions] = useState(() =>
    readStorage(REVISION_KEY)
  );

  // Automatically refresh when another component changes study tasks.
  useEffect(() => {
    function refreshCalendar() {
      setTasks(readStorage(TASK_KEY));
      setRevisions(readStorage(REVISION_KEY));
    }

    window.addEventListener(
      'studybuilder-tasks-updated',
      refreshCalendar
    );

    window.addEventListener(
      'studybuilder-revisions-updated',
      refreshCalendar
    );

    window.addEventListener('storage', refreshCalendar);

    return () => {
      window.removeEventListener(
        'studybuilder-tasks-updated',
        refreshCalendar
      );

      window.removeEventListener(
        'studybuilder-revisions-updated',
        refreshCalendar
      );

      window.removeEventListener('storage', refreshCalendar);
    };
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => i + 1
    )
  ];

  function changeMonth(direction) {
    const next = new Date(year, month + direction, 1);

    setCurrentDate(next);
    setSelectedDate(getLocalDate(next));
  }

  function getDayEvents(dateString) {
    const studyTasks = tasks.filter(
      task => task.date === dateString
    );

    const revisionTasks = revisions.filter(
      item => item.nextReview === dateString
    );

    return {
      studyTasks,
      revisionTasks
    };
  }

  const selectedEvents = useMemo(
    () => getDayEvents(selectedDate),
    [selectedDate, tasks, revisions]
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
        <CalendarDays size={23} /> Smart Study Calendar
      </h2>

      <p style={{ color: '#888' }}>
        View your study tasks, exam preparation and revision schedule.
      </p>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 22
      }}>
        <button
          type="button"
          onClick={() => changeMonth(-1)}
        >
          <ChevronLeft />
        </button>

        <h3>
          {currentDate.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
          })}
        </h3>

        <button
          type="button"
          onClick={() => changeMonth(1)}
        >
          <ChevronRight />
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: 6,
        marginTop: 18
      }}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div
            key={day}
            style={{
              textAlign: 'center',
              fontWeight: 'bold',
              color: '#6956e8',
              padding: 8
            }}
          >
            {day}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} />;
          }

          const dateString = getLocalDate(
            new Date(year, month, day)
          );

          const events = getDayEvents(dateString);

          const hasEvents =
            events.studyTasks.length > 0 ||
            events.revisionTasks.length > 0;

          const isSelected = selectedDate === dateString;

          return (
            <button
              type="button"
              key={dateString}
              onClick={() => setSelectedDate(dateString)}
              style={{
                minHeight: 62,
                border: isSelected
                  ? '2px solid #6956e8'
                  : '1px solid #eee',
                borderRadius: 9,
                background: isSelected ? '#f0edff' : '#fff',
                cursor: 'pointer',
                color: '#30245c'
              }}
            >
              <strong>{day}</strong>

              {hasEvents && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 4,
                  marginTop: 6
                }}>
                  {events.studyTasks.length > 0 && (
                    <span style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: '#6956e8'
                    }} />
                  )}

                  {events.revisionTasks.length > 0 && (
                    <span style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: '#e69b39'
                    }} />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div style={{
        display: 'flex',
        gap: 18,
        flexWrap: 'wrap',
        marginTop: 18,
        fontSize: 13
      }}>
        <span>🟣 Study tasks</span>
        <span>🟠 Revision topics</span>
      </div>

      <div style={{
        marginTop: 24,
        padding: 18,
        background: '#f8f7ff',
        borderRadius: 12
      }}>
        <h3>Events for {selectedDate}</h3>

        <h4>Study Tasks</h4>

        {selectedEvents.studyTasks.length === 0 ? (
          <p style={{ color: '#888' }}>
            No study tasks scheduled.
          </p>
        ) : (
          selectedEvents.studyTasks.map((task, index) => (
            <div
              key={task.id || index}
              style={{
                padding: 10,
                background: '#fff',
                borderRadius: 8,
                marginTop: 8
              }}
            >
              <p style={{
                margin: 0,
                color: task.done ? '#888' : '#30245c',
                textDecoration: task.done ? 'line-through' : 'none'
              }}>
                📘 {task.subject || 'Study'} — {task.topic || task.title || 'Study task'}
              </p>

              <small style={{ color: '#888' }}>
                {task.hours || '1'} hour(s) · {task.done ? 'Completed' : 'Pending'}
              </small>
            </div>
          ))
        )}

        <h4 style={{ marginTop: 20 }}>Revision Topics</h4>

        {selectedEvents.revisionTasks.length === 0 ? (
          <p style={{ color: '#888' }}>
            No revision topics scheduled.
          </p>
        ) : (
          selectedEvents.revisionTasks.map((item, index) => (
            <p key={item.id || index}>
              🔁 {item.subject} — {item.topic}
            </p>
          ))
        )}
      </div>
    </section>
  );
}
