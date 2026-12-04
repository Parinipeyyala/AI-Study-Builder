
import React, { useEffect, useState } from 'react';
import { Download, FileText, FileDown, RefreshCw } from 'lucide-react';
import jsPDF from 'jspdf';

export default function NotesExporter() {
  const [notes, setNotes] = useState([]);

  const loadNotes = () => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('studybuilder-organized-notes') || '[]'
      );
      setNotes(Array.isArray(saved) ? saved : []);
    } catch {
      setNotes([]);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const formatNote = (note, index) => {
    return `
NOTE ${index + 1}
Subject: ${note.subject || 'Not specified'}
Topic: ${note.topic || 'Not specified'}

${note.content || 'No content'}

----------------------------------------
`;
  };

  const downloadTXT = (selectedNotes = notes) => {
    if (!selectedNotes.length) {
      alert('No notes available to export.');
      return;
    }

    const content = selectedNotes
      .map((note, index) => formatNote(note, index))
      .join('\n');

    const blob = new Blob([content], {
      type: 'text/plain;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'AI-Study-Builder-Notes.txt';
    link.click();

    URL.revokeObjectURL(url);
  };

  const downloadPDF = (selectedNotes = notes) => {
    if (!selectedNotes.length) {
      alert('No notes available to export.');
      return;
    }

    const pdf = new jsPDF();
    let y = 20;

    pdf.setFontSize(18);
    pdf.text('AI Study Builder - Study Notes', 15, y);
    y += 15;

    selectedNotes.forEach((note, index) => {
      if (y > 260) {
        pdf.addPage();
        y = 20;
      }

      pdf.setFontSize(14);
      pdf.text(`Note ${index + 1}`, 15, y);
      y += 8;

      pdf.setFontSize(11);

      const details = [
        `Subject: ${note.subject || 'Not specified'}`,
        `Topic: ${note.topic || 'Not specified'}`,
        '',
        note.content || 'No content'
      ];

      details.forEach(line => {
        const wrapped = pdf.splitTextToSize(String(line), 180);

        wrapped.forEach(textLine => {
          if (y > 275) {
            pdf.addPage();
            y = 20;
          }

          pdf.text(textLine, 15, y);
          y += 7;
        });
      });

      y += 10;
    });

    pdf.save('AI-Study-Builder-Notes.pdf');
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
        <FileDown color="#7655d8" />
        Study Notes Export
      </h2>

      <p style={{ color: '#888' }}>
        Download your saved notes for offline studying.
      </p>

      <div style={{
        background: '#f4f0ff',
        padding: '18px',
        borderRadius: '10px',
        margin: '18px 0'
      }}>
        <h3>{notes.length}</h3>
        <p style={{ margin: 0 }}>Saved Notes Available</p>
      </div>

      <div style={{
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={() => downloadTXT()}
          disabled={!notes.length}
          style={{
            padding: '12px 16px',
            border: 'none',
            borderRadius: '8px',
            background: '#7655d8',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            opacity: notes.length ? 1 : 0.5
          }}
        >
          <FileText size={17} /> Download TXT
        </button>

        <button
          onClick={() => downloadPDF()}
          disabled={!notes.length}
          style={{
            padding: '12px 16px',
            border: 'none',
            borderRadius: '8px',
            background: '#248d68',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            opacity: notes.length ? 1 : 0.5
          }}
        >
          <Download size={17} /> Download PDF
        </button>

        <button
          onClick={loadNotes}
          style={{
            padding: '12px 16px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            background: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <h3 style={{ marginTop: '25px' }}>Your Notes</h3>

      {notes.length === 0 ? (
        <p style={{ color: '#999' }}>
          No saved notes found. Add notes in Notes Organizer first.
        </p>
      ) : (
        notes.map((note, index) => (
          <div key={note.id || index} style={{
            padding: '13px',
            background: '#faf9ff',
            borderRadius: '9px',
            marginTop: '10px'
          }}>
            <strong>{note.topic || 'Untitled Note'}</strong>
            <p style={{ color: '#888', margin: '5px 0' }}>
              {note.subject || 'No subject'}
            </p>

            <button
              onClick={() => downloadTXT([note])}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#7655d8',
                cursor: 'pointer'
              }}
            >
              Download this note as TXT
            </button>
          </div>
        ))
      )}
    </div>
  );
}
