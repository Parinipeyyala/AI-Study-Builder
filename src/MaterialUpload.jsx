
import React, { useEffect, useMemo, useState } from 'react';
import {
  Upload,
  FileText,
  Search,
  Trash2,
  ExternalLink,
  BookOpen,
  FolderOpen
} from 'lucide-react';

export default function MaterialUpload() {
  const [materials, setMaterials] = useState([]);
  const [subject, setSubject] = useState('Computer Science');
  const [unit, setUnit] = useState('');
  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState('All');
  const [notice, setNotice] = useState('');

  // Release temporary file URLs when materials are removed or
  // the component is unmounted.
  useEffect(() => {
    return () => {
      materials.forEach((material) => {
        URL.revokeObjectURL(material.url);
      });
    };
  }, [materials]);

  const subjects = useMemo(
    () => ['All', ...new Set(materials.map((item) => item.subject))],
    [materials]
  );

  const visibleMaterials = useMemo(() => {
    const query = search.toLowerCase().trim();

    return materials.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(query) ||
        item.subject.toLowerCase().includes(query) ||
        item.unit.toLowerCase().includes(query);

      const matchesSubject =
        filterSubject === 'All' || item.subject === filterSubject;

      return matchesSearch && matchesSubject;
    });
  }, [materials, search, filterSubject]);

  function handleUpload(event) {
    const files = Array.from(event.target.files || []);
    const pdfFiles = files.filter(
      (file) =>
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf')
    );

    if (pdfFiles.length === 0) {
      setNotice('Please select a PDF file.');
      event.target.value = '';
      return;
    }

    const newMaterials = pdfFiles.map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      subject: subject.trim() || 'General',
      unit: unit.trim() || 'Uncategorized',
      size: file.size,
      file,
      url: URL.createObjectURL(file),
      addedAt: new Date().toLocaleDateString()
    }));

    setMaterials((previous) => [...newMaterials, ...previous]);
    setNotice(
      `${newMaterials.length} PDF${newMaterials.length > 1 ? 's' : ''} added successfully!`
    );
    setUnit('');
    event.target.value = '';
  }

  function removeMaterial(id) {
    setMaterials((previous) => {
      const item = previous.find((material) => material.id === id);
      if (item) URL.revokeObjectURL(item.url);
      return previous.filter((material) => material.id !== id);
    });
    setNotice('Material removed from your library.');
  }

  function formatSize(bytes) {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <section className="materials-manager" id="materials">
      <div className="materials-heading">
        <div>
          <span className="materials-eyebrow">
            <BookOpen size={15} /> YOUR LEARNING LIBRARY
          </span>
          <h2>My Study Materials</h2>
          <p>Organize your PDFs by subject and chapter.</p>
        </div>

        <div className="materials-count">
          <FolderOpen size={18} />
          <span>{materials.length} files</span>
        </div>
      </div>

      <form
        className="material-upload-form"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="material-form-grid">
          <label>
            Subject
            <input
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="e.g. Java Programming"
              maxLength={80}
            />
          </label>

          <label>
            Unit or chapter
            <input
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              placeholder="e.g. Unit 1 - OOP"
              maxLength={100}
            />
          </label>
        </div>

        <label className="material-dropzone">
          <span className="material-upload-icon">
            <Upload size={27} />
          </span>
          <strong>Choose PDF study materials</strong>
          <span>Upload one or more PDF files from your computer</span>
          <span className="material-choose-button">
            Browse PDF files
          </span>
          <input
            type="file"
            accept=".pdf,application/pdf"
            multiple
            onChange={handleUpload}
          />
        </label>

        {notice && (
          <p className="material-notice" role="status">
            {notice}
          </p>
        )}
      </form>

      <div className="materials-library-header">
        <div>
          <h3>Your library</h3>
          <p>Find and open your uploaded files.</p>
        </div>

        <span className="materials-total">
          {materials.length} total
        </span>
      </div>

      <div className="materials-controls">
        <label className="materials-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search files, subjects or chapters..."
          />
        </label>

        <select
          aria-label="Filter by subject"
          value={filterSubject}
          onChange={(event) => setFilterSubject(event.target.value)}
        >
          {subjects.map((item) => (
            <option key={item} value={item}>
              {item === 'All' ? 'All subjects' : item}
            </option>
          ))}
        </select>
      </div>

      {visibleMaterials.length === 0 ? (
        <div className="materials-empty">
          <div className="materials-empty-icon">
            <FolderOpen size={30} />
          </div>
          <h3>
            {materials.length === 0
              ? 'Your library is waiting!'
              : 'No matching materials'}
          </h3>
          <p>
            {materials.length === 0
              ? 'Upload your first PDF to begin organizing your study notes.'
              : 'Try another search term or select a different subject.'}
          </p>
        </div>
      ) : (
        <div className="materials-list">
          {visibleMaterials.map((item) => (
            <article className="material-item" key={item.id}>
              <div className="material-file-icon">
                <FileText size={23} />
              </div>

              <div className="material-file-info">
                <h4 title={item.name}>{item.name}</h4>
                <div className="material-tags">
                  <span>{item.subject}</span>
                  <span>{item.unit}</span>
                </div>
                <p>
                  {formatSize(item.size)} · Added {item.addedAt}
                </p>
              </div>

              <div className="material-actions">
                <a
                  className="material-open-button"
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  title="Open PDF in a new tab"
                >
                  <ExternalLink size={16} />
                  Open
                </a>

                <button
                  type="button"
                  className="material-delete-button"
                  onClick={() => removeMaterial(item.id)}
                  aria-label={`Remove ${item.name}`}
                  title="Remove material"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="materials-demo-note">
        Free demo mode · Files stay in this browser session and are not
        uploaded to a server.
      </p>
    </section>
  );
}