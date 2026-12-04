
import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  BookOpen,
  GraduationCap
} from 'lucide-react';

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function StudyCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(getDateKey(new Date()));
  const [tasks, setTasks] = useState([]);
  const [exams, setExams] = useState([]);

  const loadData = () => {
    try {
      setTasks(
        JSON.parse(localStorage.getItem('studybuilder-tasks') || '[]')
      );
      setExams(
        JSON.parse(localStorage.getItem('studybuilder-exams') || '[]')
      );
    } catch (error) {
      console.error('Unable to load calendar data:', error);
      setTasks([]);
      setExams([]);
    }
  };

  React.useEffect(() => {
    loadData();
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString('default', {
    month: 'long'
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const calendarDays = useMemo(() => {
    return [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
    ];
  }, [firstDay, daysInMonth]);

  const selectedTasks = tasks.filter(
    task => task.date === selectedDate
  );

  const selectedExams = exams.filter(
    exam => exam.date === selectedDate
  );

  const getDayItems = (day) => {
    if (!day) return { taskCount: 0, examCount: 0 };

    const dateKey = getDateKey(new Date(year, month, day));

    return {
      taskCount: tasks.filter(task => task.date === dateKey).length,
      examCount: exams.filter(exam => exam.date === dateKey).length
    };
  };

  const changeMonth = (amount) => {
    setCurrentDate(new Date(year, month + amount, 1));
    setSelectedDate(
      getDateKey(new Date(year, month + amount, 1))
    );
  };

  const today = getDateKey(new Date());

  const styles = {
    card: {
      background: '#ffffff',
      padding: '24px',
      borderRadius: '16px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.06)',
      marginTop: '20px',
      color: '#25213b'
    },
    button: {
      border: 'none',
      padding: '9px 12px',
      borderRadius: '8px',
      cursor: 'pointer',
      background: '#f0edff',
      color: '#6546c8'
    },
    day: {
      minHeight: '75px',
      border: '1px solid #eeeaf7',
      borderRadius: '9px',
      padding: '8px',
      cursor: 'pointer',
      background: '#ffffff',
      textAlign: 'left'
    }
  };

  return (
    <div style={styles.card}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <h2 style={{ display: 'flex', gap: '9px', alignItems: 'center' }}>
          <CalendarDays color="#7655d8" />
          Smart Study Calendar
        </h2>

        <button style={styles.button} onClick={loadData}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        margin: '20px 0'
      }}>
        <button
          style={styles.button}
          onClick={() => changeMonth(-1)}
        >
          <ChevronLeft />
        </button>

        <h3>{monthName} {year}</h3>

        <button
          style={styles.button}
          onClick={() => changeMonth(1)}
        >
          <ChevronRight />
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
        gap: '5px'
      }}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} style={{
            textAlign: 'center',
            fontWeight: 'bold',
            padding: '8px 0',
            color: '#7655d8'
          }}>
            {day}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          const dateKey = day
            ? getDateKey(new Date(year, month, day))
            : '';

          const { taskCount, examCount } = getDayItems(day);
          const isToday = dateKey === today;
          const isSelected = dateKey === selectedDate;

          return (
            <button
              key={index}
              disabled={!day}
              onClick={() => setSelectedDate(dateKey)}
              style={{
                ...styles.day,
                background: isSelected ? '#eee8ff' : '#fff',
                border: isToday
                  ? '2px solid #7655d8'
                  : '1px solid #eeeaf7'
              }}
            >
              {day && (
                <>
                  <strong>{day}</strong>

                  <div style={{
                    display: 'flex',
                    gap: '4px',
                    flexWrap: 'wrap',
                    marginTop: '8px'
                  }}>
                    {taskCount > 0 && (
                      <span style={{
                        fontSize: '10px',
                        background: '#e2f2ff',
                        color: '#1671b9',
                        padding: '3px 5px',
                        borderRadius: '5px'
                      }}>
                        {taskCount} task
                      </span>
                    )}

                    {examCount > 0 && (
                      <span style={{
                        fontSize: '10px',
                        background: '#ffe5e5',
                        color: '#c0392b',
                        padding: '3px 5px',
                        borderRadius: '5px'
                      }}>
                        {examCount} exam
                      </span>
                    )}
                  </div>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div style={{
        display: 'flex',
        gap: '15px',
        flexWrap: 'wrap',
        marginTop: '18px',
        fontSize: '13px'
      }}>
        <span>🔵 Study Tasks</span>
        <span>🔴 Exam Dates</span>
        <span>🟣 Selected Date</span>
      </div>

      <hr style={{
        border: 'none',
        borderTop: '1px solid #eee',
        margin: '22px 0'
      }} />

      <h3>Schedule for {selectedDate}</h3>

      <div style={{ marginTop: '15px' }}>
        <h4 style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#2879bd'
        }}>
          <BookOpen size={18} /> Study Tasks
        </h4>

        {selectedTasks.length === 0 ? (
          <p style={{ color: '#888' }}>No study tasks scheduled.</p>
        ) : (
          selectedTasks.map((task, index) => (
            <div key={task.id || index} style={{
              background: '#f0f7ff',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '8px'
            }}>
              <strong>{task.subject}</strong>
              <p style={{ margin: '5px 0' }}>{task.topic}</p>
              <small>
                {task.duration || 0} minutes ·{' '}
                {task.completed ? 'Completed' : 'Pending'}
              </small>
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: '20px' }}>
        <h4 style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#c0392b'
        }}>
          <GraduationCap size={19} /> Exams
        </h4>

        {selectedExams.length === 0 ? (
          <p style={{ color: '#888' }}>No exams scheduled.</p>
        ) : (
          selectedExams.map((exam, index) => (
            <div key={exam.id || index} style={{
              background: '#fff0f0',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '8px'
            }}>
              <strong>{exam.subject}</strong>
              <p style={{ margin: '5px 0' }}>
                Exam Date: {exam.date}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
