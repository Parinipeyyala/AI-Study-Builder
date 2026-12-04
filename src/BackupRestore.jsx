
import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Database,
  ShieldCheck,
  FileJson
} from 'lucide-react';

const STORAGE_KEYS = [
  'studybuilder-tasks',
  'studybuilder-revision-topics',
  'studybuilder-flashcards',
  'studybuilder-flashcards-known',
  'studybuilder-quiz-results',
  'studybuilder-session-history',
  'studybuilder-daily-goal',
  'studybuilder-study-hours',
  'studybuilder-exams',
  'studybuilder-organized-notes',
  'studybuilder-important-topics',
  'studybuilder-bookmarks',
  'studybuilder-earned-badges'
];

export default function BackupRestore() {
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const fileInputRef = useRef(null);

  function createBackup() {
    try {
      const backupData = {};

      STORAGE_KEYS.forEach(key => {
        const value = localStorage.getItem(key);

        if (value !== null) {
          backupData[key] = value;
        }
      });

      const backup = {
        appName: 'AI Study Builder',
        backupVersion: 1,
        createdAt: new Date().toISOString(),
        data: backupData
      };

      const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: 'application/json' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = `study-builder-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      setMessage('Your study data backup was downloaded successfully.');
      setMessageType('success');
    } catch (error) {
      console.error(error);
      setMessage('Could not create the backup.');
      setMessageType('error');
    }
  }

  async function restoreBackup(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      if (!file.name.toLowerCase().endsWith('.json')) {
        throw new Error('Please select a JSON backup file.');
      }

      const text = await file.text();
      const backup = JSON.parse(text);

      if (
        backup.appName !== 'AI Study Builder' ||
        backup.backupVersion !== 1 ||
        !backup.data ||
        typeof backup.data !== 'object' ||
        Array.isArray(backup.data)
      ) {
        throw new Error('This is not a valid Study Builder backup.');
      }

      const entries = Object.entries(backup.data);

      if (
        entries.length === 0 ||
        entries.some(([key, value]) =>
          !STORAGE_KEYS.includes(key) ||
          typeof value !== 'string'
        )
      ) {
        throw new Error('The backup contains invalid study data.');
      }

      // Validate every stored value before changing localStorage.
      entries.forEach(([key, value]) => {
        const parsed = JSON.parse(value);

        if (
          parsed === null ||
          typeof parsed !== 'object'
        ) {
          throw new Error(`Invalid data found for ${key}.`);
        }
      });

      const confirmed = window.confirm(
        'Restoring this backup will replace matching saved study data. Continue?'
      );

      if (!confirmed) {
        event.target.value = '';
        return;
      }

      // Keep existing values in case restoring fails.
      const previousValues = {};

      entries.forEach(([key]) => {
        previousValues[key] = localStorage.getItem(key);
      });

      try {
        entries.forEach(([key, value]) => {
          localStorage.setItem(key, value);
        });
      } catch (error) {
        entries.forEach(([key]) => {
          const previous = previousValues[key];

          if (previous === null) {
            localStorage.removeItem(key);
          } else {
            localStorage.setItem(key, previous);
          }
        });

        throw error;
      }

      setMessage(
        'Backup restored successfully! Refresh the page to update all features.'
      );
      setMessageType('success');
    } catch (error) {
      setMessage(error.message || 'Could not restore the backup.');
      setMessageType('error');
    } finally {
      event.target.value = '';
    }
  }

  return (
    <div style={{
      padding: '24px',
      background: '#f8f7ff',
      borderRadius: '16px',
      marginTop: '25px'
    }}>
      <h2 style={{ color: '#39256b' }}>
        <Database
          size={25}
          style={{ verticalAlign: 'middle', marginRight: '8px' }}
        />
        Study Data Backup & Restore
      </h2>

      <p style={{ color: '#777' }}>
        Keep your learning progress safe by downloading and restoring
        your saved study information.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginTop: '22px'
      }}>
        <div style={{
          background: 'white',
          padding: '22px',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <Download size={35} color="#6c4bd3" />

          <h3 style={{ color: '#39256b' }}>
            Download Backup
          </h3>

          <p style={{ color: '#777', fontSize: '14px' }}>
            Save your study data as a JSON file on your computer.
          </p>

          <button
            type="button"
            onClick={createBackup}
            style={buttonStyle}
          >
            <Download size={16} />
            {' '}Download Backup
          </button>
        </div>

        <div style={{
          background: 'white',
          padding: '22px',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <Upload size={35} color="#219653" />

          <h3 style={{ color: '#39256b' }}>
            Restore Backup
          </h3>

          <p style={{ color: '#777', fontSize: '14px' }}>
            Restore your saved information from a previous backup file.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={restoreBackup}
            style={{ display: 'none' }}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              ...buttonStyle,
              background: '#219653'
            }}
          >
            <Upload size={16} />
            {' '}Choose Backup File
          </button>
        </div>
      </div>

      <div style={{
        background: 'white',
        padding: '18px',
        borderRadius: '12px',
        marginTop: '20px'
      }}>
        <h3 style={{ color: '#39256b' }}>
          <ShieldCheck
            size={20}
            style={{ verticalAlign: 'middle', marginRight: '6px' }}
          />
          Included in Backup
        </h3>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          {[
            'Study Tasks',
            'Flashcards',
            'Quiz Results',
            'Study Sessions',
            'Daily Goals',
            'Exam Dates',
            'Organized Notes',
            'Important Topics',
            'Bookmarks',
            'Achievements'
          ].map(item => (
            <span
              key={item}
              style={{
                background: '#f0ebff',
                color: '#6c4bd3',
                padding: '8px 12px',
                borderRadius: '20px',
                fontSize: '13px'
              }}
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {message && (
        <div
          role="status"
          style={{
            marginTop: '18px',
            padding: '13px',
            borderRadius: '8px',
            background: messageType === 'success' ? '#e8f7ed' : '#fdeaea',
            color: messageType === 'success' ? '#219653' : '#c0392b'
          }}
        >
          <FileJson
            size={17}
            style={{ verticalAlign: 'middle', marginRight: '6px' }}
          />
          {message}
        </div>
      )}

      <p style={{
        color: '#888',
        fontSize: '12px',
        marginTop: '18px'
      }}>
        Backup files are stored on your computer. Keep them private and
        remember that restoring replaces matching saved data.
      </p>
    </div>
  );
}

const buttonStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '7px',
  padding: '11px 16px',
  background: '#6c4bd3',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer'
};
