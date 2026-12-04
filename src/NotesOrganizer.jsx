
import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, Plus, Search, Edit3, Trash2,
  Save, X, FileText
} from 'lucide-react';

const STORAGE_KEY = 'studybuilder-organized-notes';

export default function NotesOrganizer({ materialText, materialName }) {
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState('All');
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: '',
    subject: '',
    unit: '',
    content: ''
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const subjects = [
    ...new Set(notes.map(note => note.subject).filter(Boolean))
  ];

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch =
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase()) ||
        note.unit.toLowerCase().includes(search.toLowerCase());

      const matchesSubject =
        filterSubject === 'All' ||
        note.subject === filterSubject;

      return matchesSearch && matchesSubject;
    });
  }, [notes, search, filterSubject]);

  function updateForm(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  }
function importPDFNotes() {
  if (!materialText || !materialText.trim()) {
    alert('Please upload and extract a PDF first.');
    return;
  }

  const title = materialName
    ? materialName.replace(/\.pdf$/i, '')
    : 'Imported PDF Notes';

  setForm({
    title,
    subject: '',
    unit: '',
    content: materialText
      .replace(/--- Page \d+ ---/g, '')
      .trim()
  });

  setEditingId(null);

  alert('PDF content added! Enter the subject and unit, then save.');
}
  function saveNote(event) {
    event.preventDefault();
{materialText && (
  <button
    type="button"
    onClick={importPDFNotes}
    style={{
      background: '#eeeaf8',
      color: '#5141c5',
      border: 0,
      padding: '11px 17px',
      borderRadius: 8,
      cursor: 'pointer'
    }}
  >
    Import Extracted PDF Content
  </button>
)}
    if (!form.title.trim() || !form.subject.trim() ||
        !form.content.trim()) {
      alert('Please enter title, subject and note content.');
      return;
    }

    if (editingId !== null) {
      setNotes(previous => previous.map(note =>
        note.id === editingId
          ? { ...note, ...form, updatedAt: new Date().toISOString() }
          : note
      ));
    } else {
      const newNote = {
        id: `${Date.now()}-${Math.random()}`,
        ...form,
        createdAt: new Date().toISOString()
      };

      setNotes(previous => [newNote, ...previous]);
    }

    setForm(emptyForm);
    setEditingId(null);
  }

  function editNote(note) {
    setForm({
      title: note.title,
      subject: note.subject,
      unit: note.unit,
      content: note.content
    });

    setEditingId(note.id);
  }

  function deleteNote(id) {
    if (window.confirm('Are you sure you want to delete this note?')) {
      setNotes(previous => previous.filter(note => note.id !== id));

      if (editingId === id) {
        cancelEdit();
      }
    }
  }

  function cancelEdit() {
    setForm(emptyForm);
    setEditingId(null);
  }

  return (
    <section style={{
      background: '#fff',
      padding: 24,
      borderRadius: 16,
      marginTop: 24,
      boxShadow: '0 4px 18px rgba(40,30,80,0.06)'
    }}>
      <h2 style={{ color: '#30245c' }}>
        <BookOpen size={23} /> Study Notes Organizer
      </h2>

      <p style={{ color: '#888', fontSize: 14 }}>
        Create and organize your study notes by subject and unit.
      </p>

      <form onSubmit={saveNote} style={{
        background: '#f8f7ff',
        padding: 18,
        borderRadius: 12,
        marginTop: 20
      }}>
        <h3>
          {editingId !== null ? 'Edit Note' : 'Create New Note'}
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12
        }}>
          <input
            placeholder="Note Title"
            value={form.title}
            onChange={e => updateForm('title', e.target.value)}
          />

          <input
            placeholder="Subject (e.g. Java)"
            value={form.subject}
            onChange={e => updateForm('subject', e.target.value)}
          />

          <input
            placeholder="Unit (e.g. Unit 1)"
            value={form.unit}
            onChange={e => updateForm('unit', e.target.value)}
          />
        </div>

        <textarea
          placeholder="Write your study notes here..."
          value={form.content}
          onChange={e => updateForm('content', e.target.value)}
          rows={6}
          style={{
            width: '100%',
            marginTop: 12,
            padding: 12,
            border: '1px solid #ddd',
            borderRadius: 8,
            fontFamily: 'inherit',
            resize: 'vertical'
          }}
        />

        <div style={{
          display: 'flex',
          gap: 10,
          marginTop: 12
        }}>
          <button type="submit" style={{
            background: '#6956e8',
            color: '#fff',
            border: 0,
            padding: '11px 17px',
            borderRadius: 8,
            cursor: 'pointer'
          }}>
            <Save size={16} />
            {editingId !== null ? ' Update Note' : ' Save Note'}
          </button>

          {editingId !== null && (
            <button type="button" onClick={cancelEdit} style={{
              background: '#eee',
              border: 0,
              padding: '11px 17px',
              borderRadius: 8,
              cursor: 'pointer'
            }}>
              <X size={16} /> Cancel
            </button>
          )}
        </div>
      </form>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 10,
        marginTop: 22
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flex: 1,
          minWidth: 180,
          border: '1px solid #ddd',
          padding: 10,
          borderRadius: 8
        }}>
          <Search size={17} color="#888" />
          <input
            placeholder="Search notes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ border: 0, outline: 'none', width: '100%' }}
          />
        </div>

        <select
          value={filterSubject}
          onChange={e => setFilterSubject(e.target.value)}
          style={{
            padding: 10,
            border: '1px solid #ddd',
            borderRadius: 8
          }}
        >
          <option value="All">All Subjects</option>
          {subjects.map(subject => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </select>
      </div>

      <h3 style={{ marginTop: 24 }}>
        My Notes ({filteredNotes.length})
      </h3>

      {filteredNotes.length === 0 ? (
        <p style={{ color: '#888' }}>
          No notes found. Create your first study note!
        </p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: 14,
          marginTop: 15
        }}>
          {filteredNotes.map(note => (
            <div key={note.id} style={{
              border: '1px solid #eeeaf8',
              padding: 16,
              borderRadius: 12,
              background: '#fff'
            }}>
              <FileText size={22} color="#6956e8" />

              <h3>{note.title}</h3>

              <p style={{ color: '#6956e8', fontSize: 13 }}>
                {note.subject} {note.unit && `• ${note.unit}`}
              </p>

              <p style={{
                color: '#777',
                fontSize: 13,
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
                maxHeight: 110,
                overflow: 'auto'
              }}>
                {note.content}
              </p>

              <div style={{
                display: 'flex',
                gap: 10,
                marginTop: 12
              }}>
                <button
                  type="button"
                  onClick={() => editNote(note)}
                  style={{
                    background: '#f1edff',
                    color: '#6956e8',
                    border: 0,
                    padding: 9,
                    borderRadius: 7,
                    cursor: 'pointer'
                  }}
                >
                  <Edit3 size={15} /> Edit
                </button>

                <button
                  type="button"
                  onClick={() => deleteNote(note.id)}
                  style={{
                    background: '#fff0f0',
                    color: '#d64545',
                    border: 0,
                    padding: 9,
                    borderRadius: 7,
                    cursor: 'pointer'
                  }}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p style={{ color: '#888', fontSize: 12, marginTop: 18 }}>
        Notes are saved in your browser using localStorage.
      </p>
    </section>
  );
}
