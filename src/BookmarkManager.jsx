
import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Plus,
  Search,
  Trash2,
  Edit3,
  ExternalLink,
  Save,
  X
} from 'lucide-react';

const STORAGE_KEY = 'studybuilder-bookmarks';

export default function BookmarkManager() {
  const [bookmarks, setBookmarks] = useState([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Notes');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || '[]'
      );
      setBookmarks(Array.isArray(saved) ? saved : []);
    } catch {
      setBookmarks([]);
    }
  }, []);

  function saveBookmarks(updated) {
    setBookmarks(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  function resetForm() {
    setTitle('');
    setSubject('');
    setCategory('Notes');
    setUrl('');
    setDescription('');
    setEditingId(null);
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim() || !subject.trim()) {
      alert('Please enter a title and subject.');
      return;
    }

    let safeUrl = url.trim();

    if (safeUrl && !/^https?:\/\//i.test(safeUrl)) {
      safeUrl = `https://${safeUrl}`;
    }

    if (safeUrl) {
      try {
        const parsed = new URL(safeUrl);
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          alert('Please enter a valid web link.');
          return;
        }
      } catch {
        alert('Please enter a valid web link.');
        return;
      }
    }

    if (editingId !== null) {
      const updated = bookmarks.map(item =>
        item.id === editingId
          ? {
              ...item,
              title: title.trim(),
              subject: subject.trim(),
              category,
              url: safeUrl,
              description: description.trim()
            }
          : item
      );

      saveBookmarks(updated);
    } else {
      const newBookmark = {
        id: Date.now(),
        title: title.trim(),
        subject: subject.trim(),
        category,
        url: safeUrl,
        description: description.trim(),
        createdAt: new Date().toISOString()
      };

      saveBookmarks([newBookmark, ...bookmarks]);
    }

    resetForm();
  }

  function editBookmark(item) {
    setTitle(item.title);
    setSubject(item.subject);
    setCategory(item.category);
    setUrl(item.url);
    setDescription(item.description);
    setEditingId(item.id);
  }

  function deleteBookmark(id) {
    if (window.confirm('Delete this bookmark?')) {
      saveBookmarks(bookmarks.filter(item => item.id !== id));
      if (editingId === id) resetForm();
    }
  }

  const categories = useMemo(
    () => ['All', ...new Set(bookmarks.map(item => item.category))],
    [bookmarks]
  );

  const filtered = bookmarks.filter(item => {
    const query = search.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.subject.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);

    const matchesCategory =
      filter === 'All' || item.category === filter;

    return matchesSearch && matchesCategory;
  });

  const inputStyle = {
    width: '100%',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    boxSizing: 'border-box',
    fontSize: '14px'
  };

  return (
    <div style={{
      padding: '24px',
      background: '#f8f7ff',
      borderRadius: '16px',
      marginTop: '25px'
    }}>
      <h2 style={{ color: '#39256b' }}>
        <Bookmark
          size={25}
          style={{ verticalAlign: 'middle', marginRight: '8px' }}
        />
        Study Material Bookmarks
      </h2>

      <p style={{ color: '#777' }}>
        Save and quickly access your important learning resources.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          display: 'grid',
          gap: '12px',
          marginBottom: '22px'
        }}
      >
        <h3 style={{ color: '#39256b', margin: 0 }}>
          {editingId !== null ? 'Edit Bookmark' : 'Add New Bookmark'}
        </h3>

        <input
          style={inputStyle}
          placeholder="Bookmark title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <input
          style={inputStyle}
          placeholder="Subject name"
          value={subject}
          onChange={e => setSubject(e.target.value)}
          required
        />

        <select
          style={inputStyle}
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option>Notes</option>
          <option>PDF</option>
          <option>Video</option>
          <option>Website</option>
          <option>Questions</option>
          <option>Other</option>
        </select>

        <input
          style={inputStyle}
          type="text"
          placeholder="Resource URL (optional)"
          value={url}
          onChange={e => setUrl(e.target.value)}
        />

        <textarea
          style={{ ...inputStyle, minHeight: '90px' }}
          placeholder="Short description (optional)"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="submit" style={buttonStyle}>
            <Save size={16} />{' '}
            {editingId !== null ? 'Update Bookmark' : 'Save Bookmark'}
          </button>

          {editingId !== null && (
            <button type="button" onClick={resetForm} style={{
              ...buttonStyle,
              background: '#777'
            }}>
              <X size={16} /> Cancel
            </button>
          )}
        </div>
      </form>

      <div style={{
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
        marginBottom: '20px'
      }}>
        <input
          style={{ ...inputStyle, flex: '1 1 200px' }}
          placeholder="Search bookmarks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          style={{ ...inputStyle, flex: '1 1 160px' }}
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          {categories.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      <h3 style={{ color: '#39256b' }}>
        Saved Bookmarks ({filtered.length})
      </h3>

      {filtered.length === 0 && (
        <p style={{ color: '#888', textAlign: 'center', padding: '20px' }}>
          No bookmarks found. Save your first resource!
        </p>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '15px'
      }}>
        {filtered.map(item => (
          <div
            key={item.id}
            style={{
              background: 'white',
              padding: '18px',
              borderRadius: '12px',
              border: '1px solid #e8e2fa'
            }}
          >
            <span style={{
              color: '#6c4bd3',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              {item.subject} · {item.category}
            </span>

            <h3 style={{ color: '#39256b' }}>
              {item.title}
            </h3>

            <p style={{
              color: '#777',
              fontSize: '14px',
              overflowWrap: 'anywhere'
            }}>
              {item.description || 'No description added.'}
            </p>

            <div style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap',
              alignItems: 'center'
            }}>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#2878c8', fontSize: '14px' }}
                >
                  <ExternalLink size={15} /> Open Link
                </a>
              )}

              <button
                type="button"
                onClick={() => editBookmark(item)}
                aria-label={`Edit ${item.title}`}
                style={iconButtonStyle}
              >
                <Edit3 size={17} />
              </button>

              <button
                type="button"
                onClick={() => deleteBookmark(item.id)}
                aria-label={`Delete ${item.title}`}
                style={{ ...iconButtonStyle, color: '#d9534f' }}
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const buttonStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  padding: '11px 16px',
  background: '#6c4bd3',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer'
};

const iconButtonStyle = {
  border: 'none',
  background: 'transparent',
  color: '#2878c8',
  cursor: 'pointer'
};
