
import React, { useEffect, useState } from 'react';
import {
  BookOpen, Plus, Trash2, CheckCircle,
  Circle, GraduationCap
} from 'lucide-react';

const STORAGE_KEY = 'studybuilder-syllabus';

export default function SyllabusTracker() {
  const [subjects, setSubjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [subjectName, setSubjectName] = useState('');
  const [unitName, setUnitName] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
  }, [subjects]);

  function addUnit() {
    if (!subjectName.trim() || !unitName.trim()) {
      alert('Please enter both subject and unit name.');
      return;
    }

    const existing = subjects.find(
      item => item.name.toLowerCase() === subjectName.trim().toLowerCase()
    );

    if (existing) {
      setSubjects(previous =>
        previous.map(item =>
          item.id === existing.id
            ? {
                ...item,
                units: [
                  ...item.units,
                  {
                    id: `${Date.now()}-${Math.random()}`,
                    name: unitName.trim(),
                    completed: false
                  }
                ]
              }
            : item
        )
      );
    } else {
      setSubjects(previous => [
        ...previous,
        {
          id: `${Date.now()}-${Math.random()}`,
          name: subjectName.trim(),
          units: [{
            id: `${Date.now()}-${Math.random()}`,
            name: unitName.trim(),
            completed: false
          }]
        }
      ]);
    }

    setUnitName('');
  }

  function toggleUnit(subjectId, unitId) {
    setSubjects(previous =>
      previous.map(subject =>
        subject.id === subjectId
          ? {
              ...subject,
              units: subject.units.map(unit =>
                unit.id === unitId
                  ? { ...unit, completed: !unit.completed }
                  : unit
              )
            }
          : subject
      )
    );
  }

  function deleteUnit(subjectId, unitId) {
    setSubjects(previous =>
      previous
        .map(subject => ({
          ...subject,
          units: subject.units.filter(unit => unit.id !== unitId)
        }))
        .filter(subject => subject.units.length > 0)
    );
  }

  function deleteSubject(subjectId) {
    setSubjects(previous =>
      previous.filter(subject => subject.id !== subjectId)
    );
  }

  const totalUnits = subjects.reduce(
    (sum, subject) => sum + subject.units.length, 0
  );

  const completedUnits = subjects.reduce(
    (sum, subject) =>
      sum + subject.units.filter(unit => unit.completed).length,
    0
  );

  const overallProgress = totalUnits
    ? Math.round((completedUnits / totalUnits) * 100)
    : 0;

  return (
    <section style={{
      background: '#fff',
      padding: 24,
      borderRadius: 16,
      marginTop: 24,
      boxShadow: '0 4px 18px rgba(40,30,80,0.06)'
    }}>
      <h2 style={{
        color: '#30245c',
        display: 'flex',
        alignItems: 'center',
        gap: 10
      }}>
        <GraduationCap size={25} />
        Subject-wise Syllabus Tracker
      </h2>

      <p style={{ color: '#888', fontSize: 13 }}>
        Organize subjects, add units and monitor syllabus completion.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 12,
        marginTop: 20
      }}>
        <input
          value={subjectName}
          onChange={e => setSubjectName(e.target.value)}
          placeholder="Subject name (e.g. Java)"
          style={inputStyle}
        />

        <input
          value={unitName}
          onChange={e => setUnitName(e.target.value)}
          placeholder="Unit name (e.g. Unit 1)"
          style={inputStyle}
        />
      </div>

      <button onClick={addUnit} style={buttonStyle}>
        <Plus size={17} /> Add Unit
      </button>

      <div style={{
        background: '#f7f5ff',
        padding: 18,
        borderRadius: 12,
        marginTop: 22
      }}>
        <h3 style={{ margin: '0 0 10px', color: '#30245c' }}>
          Overall Syllabus Progress
        </h3>

        <h2 style={{ color: '#6956e8', margin: '5px 0' }}>
          {overallProgress}%
        </h2>

        <p style={{ color: '#777', fontSize: 13 }}>
          {completedUnits} of {totalUnits} units completed
        </p>

        <div style={{
          height: 11,
          background: '#e3def5',
          borderRadius: 20,
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${overallProgress}%`,
            height: '100%',
            background: '#6956e8',
            transition: 'width 0.3s'
          }} />
        </div>
      </div>

      <div style={{ marginTop: 22 }}>
        {subjects.map(subject => {
          const completed = subject.units.filter(
            unit => unit.completed
          ).length;

          const progress = subject.units.length
            ? Math.round(completed / subject.units.length * 100)
            : 0;

          return (
            <div key={subject.id} style={{
              border: '1px solid #eeeaf8',
              padding: 16,
              borderRadius: 12,
              marginBottom: 15
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10
              }}>
                <h3 style={{
                  color: '#30245c',
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <BookOpen size={19} />
                  {subject.name}
                </h3>

                <button
                  onClick={() => deleteSubject(subject.id)}
                  title="Delete subject and all its units"
                  style={deleteButtonStyle}
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <p style={{ color: '#888', fontSize: 13 }}>
                {completed} / {subject.units.length} units completed
                {' · '}{progress}%
              </p>

              <div style={{
                height: 8,
                background: '#eeeaf8',
                borderRadius: 20,
                overflow: 'hidden',
                marginBottom: 15
              }}>
                <div style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: '#6956e8'
                }} />
              </div>

              {subject.units.map(unit => (
                <div key={unit.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 0',
                  borderTop: '1px solid #f1eef8'
                }}>
                  <button
                    onClick={() => toggleUnit(subject.id, unit.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      border: 0,
                      background: 'transparent',
                      cursor: 'pointer',
                      color: unit.completed ? '#21965b' : '#444',
                      textAlign: 'left'
                    }}
                  >
                    {unit.completed
                      ? <CheckCircle size={18} />
                      : <Circle size={18} />
                    }

                    <span style={{
                      textDecoration: unit.completed ? 'line-through' : 'none'
                    }}>
                      {unit.name}
                    </span>
                  </button>

                  <button
                    onClick={() => deleteUnit(subject.id, unit.id)}
                    title="Delete unit"
                    style={deleteButtonStyle}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          );
        })}

        {subjects.length === 0 && (
          <p style={{ textAlign: 'center', color: '#888', padding: 20 }}>
            No subjects added yet. Start by adding your first subject and unit!
          </p>
        )}
      </div>
    </section>
  );
}

const inputStyle = {
  padding: 12,
  border: '1px solid #ddd',
  borderRadius: 8,
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box'
};

const buttonStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 7,
  background: '#6956e8',
  color: '#fff',
  border: 0,
  padding: '11px 18px',
  borderRadius: 8,
  marginTop: 13,
  cursor: 'pointer'
};

const deleteButtonStyle = {
  border: 0,
  padding: 8,
  borderRadius: 7,
  background: '#fff0f0',
  color: '#d64545',
  cursor: 'pointer'
};
