
import React, { useEffect, useState } from 'react';
import { CalendarDays, Plus, Trash2, Clock, GraduationCap } from 'lucide-react';

const STORAGE_KEY = 'studybuilder-exams';

export default function ExamCountdown() {
  const [exams, setExams] = useState([]);
  const [subject, setSubject] = useState('');
  const [examDate, setExamDate] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      setExams(Array.isArray(saved) ? saved : []);
    } catch {
      setExams([]);
    }
  }, []);

  function saveExams(updatedExams) {
    setExams(updatedExams);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedExams));
  }

  function addExam(e) {
    e.preventDefault();

    if (!subject.trim() || !examDate) {
      alert('Please enter the subject and exam date.');
      return;
    }

    const newExam = {
      id: Date.now(),
      subject: subject.trim(),
      date: examDate
    };

    saveExams([...exams, newExam]);
    setSubject('');
    setExamDate('');
  }

  function deleteExam(id) {
    saveExams(exams.filter(exam => exam.id !== id));
  }

  function getDaysRemaining(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const exam = new Date(`${dateString}T00:00:00`);
    const difference = exam.getTime() - today.getTime();

    return Math.ceil(difference / (1000 * 60 * 60 * 24));
  }

  const sortedExams = [...exams].sort(
    (a, b) => a.date.localeCompare(b.date)
  );

  const upcomingExams = sortedExams.filter(
    exam => getDaysRemaining(exam.date) >= 0
  );

  const completedExams = sortedExams.filter(
    exam => getDaysRemaining(exam.date) < 0
  );

  return (
    <div style={{
      padding: '24px',
      background: '#f8f7ff',
      borderRadius: '16px',
      marginTop: '25px'
    }}>
      <h2 style={{ color: '#39256b' }}>
        <GraduationCap
          size={25}
          style={{ verticalAlign: 'middle', marginRight: '8px' }}
        />
        Smart Exam Countdown
      </h2>

      <p style={{ color: '#777' }}>
        Track your upcoming examinations and prepare on time.
      </p>

      <form
        onSubmit={addExam}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '25px'
        }}
      >
        <input
          type="text"
          placeholder="Enter subject name"
          value={subject}
          onChange={e => setSubject(e.target.value)}
          required
          style={{
            flex: '1 1 200px',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #ddd'
          }}
        />

        <input
          type="date"
          value={examDate}
          onChange={e => setExamDate(e.target.value)}
          min={new Date().toLocaleDateString('en-CA')}
          required
          style={{
            flex: '1 1 160px',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #ddd'
          }}
        />

        <button
          type="submit"
          style={{
            padding: '12px 18px',
            background: '#6c4bd3',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          <Plus size={16} style={{ verticalAlign: 'middle' }} />
          {' '}Add Exam
        </button>
      </form>

      <h3 style={{ color: '#39256b' }}>
        <CalendarDays size={19} style={{ verticalAlign: 'middle' }} />
        {' '}Upcoming Exams ({upcomingExams.length})
      </h3>

      {upcomingExams.length === 0 && (
        <p style={{ color: '#888' }}>
          No upcoming exams. Add an exam date to get started.
        </p>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: '15px'
      }}>
        {upcomingExams.map(exam => {
          const days = getDaysRemaining(exam.date);

          return (
            <div
              key={exam.id}
              style={{
                background: 'white',
                padding: '18px',
                borderRadius: '12px',
                border: '1px solid #e8e2fa',
                boxShadow: '0 3px 10px rgba(0,0,0,0.04)'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '10px'
              }}>
                <h3 style={{
                  color: '#39256b',
                  margin: '0 0 12px'
                }}>
                  {exam.subject}
                </h3>

                <button
                  type="button"
                  onClick={() => deleteExam(exam.id)}
                  aria-label={`Delete ${exam.subject}`}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#d9534f',
                    cursor: 'pointer'
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <p style={{ color: '#777' }}>
                <CalendarDays size={15} />{' '}
                {new Date(`${exam.date}T00:00:00`).toLocaleDateString()}
              </p>

              <div style={{
                background: '#f0ebff',
                color: '#6c4bd3',
                padding: '12px',
                borderRadius: '8px',
                fontWeight: 'bold',
                textAlign: 'center'
              }}>
                <Clock size={17} style={{ verticalAlign: 'middle' }} />
                {' '}
                {days === 0
                  ? 'Exam is Today!'
                  : `${days} Days Remaining`}
              </div>
            </div>
          );
        })}
      </div>

      {completedExams.length > 0 && (
        <>
          <h3 style={{ color: '#777', marginTop: '25px' }}>
            Previous Exam Dates
          </h3>

          {completedExams.map(exam => (
            <div
              key={exam.id}
              style={{
                background: '#eee',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '8px',
                display: 'flex',
                justifyContent: 'space-between'
              }}
            >
              <span>{exam.subject}</span>
              <span style={{ color: '#777' }}>
                {exam.date} · Date passed
              </span>
              <button
                type="button"
                onClick={() => deleteExam(exam.id)}
                aria-label={`Delete ${exam.subject}`}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#d9534f',
                  cursor: 'pointer'
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
