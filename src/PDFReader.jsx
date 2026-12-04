import React, { useState } from 'react';
import { FileText, LoaderCircle } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();
export default function PDFReader({ onTextExtracted }) {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function readPDF(selectedFile) {
    setFile(selectedFile);
    setText('');
    setError('');
    setLoading(true);

    try {
      const buffer = await selectedFile.arrayBuffer();

      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer)
      }).promise;

      let extractedText = '';

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        const pageText = content.items
          .filter(item => 'str' in item)
          .map(item => item.str)
          .join(' ');

        extractedText += `\n\n--- Page ${pageNumber} ---\n${pageText}`;
      }

      const cleanText = extractedText.trim();
      const textWithoutPageLabels = cleanText
        .replace(/--- Page \d+ ---/g, '')
        .trim();

      if (!textWithoutPageLabels) {
        setError(
          'No selectable text was found. This PDF may contain scanned images and need OCR.'
        );
        return;
      }

      // Display the extracted text.
      setText(cleanText);

      // Send the extracted text and filename to the Summary Generator.
      if (typeof onTextExtracted === 'function') {
        onTextExtracted(cleanText, selectedFile.name);
      }
    } catch (err) {
      console.error('PDF extraction error:', err);
      setError('Could not read this PDF. Please try another PDF file.');
    } finally {
      setLoading(false);
    }
  }

  function downloadText() {
    if (!text) return;

    const blob = new Blob([text], {
      type: 'text/plain;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'extracted-study-notes.txt';
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <h2>PDF Text Extractor</h2>
          <p>Read your study material directly in your browser.</p>
        </div>
      </div>

      <label
        style={{
          display: 'block',
          background: '#fff',
          border: '1px dashed #cfc7ee',
          padding: 25,
          borderRadius: 14,
          cursor: 'pointer'
        }}
      >
        <FileText size={28} color="#6956e8" />
        <h3>Select a PDF to read</h3>

        <p style={{ color: '#89879b', fontSize: 13 }}>
          Choose a text-based PDF from your computer.
        </p>

        <input
          type="file"
          accept=".pdf,application/pdf"
          hidden
          onChange={event => {
            const selectedFile = event.target.files?.[0];

            if (selectedFile) {
              if (
                selectedFile.type !== 'application/pdf' &&
                !selectedFile.name.toLowerCase().endsWith('.pdf')
              ) {
                setError('Please select a valid PDF file.');
              } else {
                readPDF(selectedFile);
              }
            }

            event.target.value = '';
          }}
        />
      </label>

      {loading && (
        <p>
          <LoaderCircle size={17} /> Extracting text from your PDF...
        </p>
      )}

      {error && (
        <p style={{ color: '#c0394b' }} role="alert">
          {error}
        </p>
      )}

      {text && (
        <div style={{ marginTop: 20 }}>
          <h3>Extracted text</h3>

          <p style={{ color: '#89879b', fontSize: 12 }}>
            {file?.name} · {text.length.toLocaleString()} characters
          </p>

          <textarea
            readOnly
            value={text}
            aria-label="Extracted PDF text"
            style={{
              width: '100%',
              minHeight: 280,
              padding: 16,
              border: '1px solid #e5e2f0',
              borderRadius: 12,
              fontFamily: 'inherit',
              fontSize: 13,
              lineHeight: 1.7,
              resize: 'vertical'
            }}
          />

          <button
            type="button"
            onClick={downloadText}
            style={{
              marginTop: 12,
              background: '#6956e8',
              color: '#fff',
              border: 0,
              borderRadius: 9,
              padding: '12px 17px',
              cursor: 'pointer'
            }}
          >
            Download extracted text
          </button>

          <p style={{ color: '#5141c5', fontSize: 13 }}>
            Your extracted text has been sent to Smart Summary Generator.
            Scroll down to generate your summary.
          </p>
        </div>
      )}
    </section>
  );
}
