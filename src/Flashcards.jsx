import React, { useEffect, useState } from 'react';
import {
  Layers,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  BookOpen,
  Sparkles
} from 'lucide-react';

const sampleCards = [
  {
    question: 'What is Java?',
    answer:
      'Java is a high-level, class-based programming language designed to be portable across platforms.'
  },
  {
    question: 'What is Object-Oriented Programming?',
    answer:
      'OOP is a programming approach based on objects and classes. Its main principles include encapsulation, inheritance, polymorphism, and abstraction.'
  },
  {
    question: 'What is a class in Java?',
    answer:
      'A class is a blueprint that defines the data and methods that its objects can have.'
  },
  {
    question: 'What is an object?',
    answer:
      'An object is an instance of a class. It can have state, represented by fields, and behavior, represented by methods.'
  },
  {
    question: 'What is inheritance?',
    answer:
      'Inheritance allows a class to acquire accessible fields and methods from another class using the extends keyword.'
  }
];

// Create simple flashcards from extracted PDF text.
function createCardsFromText(text) {
  const sentences = text
    .replace(/--- Page \d+ ---/g, '')
    .replace(/\s+/g, ' ')
    .split(/[.!?]+/)
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.length > 25);

  const generatedCards = sentences.slice(0, 20).map(sentence => {
    const definitionMatch = sentence.match(
      /^(.{2,65}?)\s+(?:is|are|means|refers to|is defined as|consists of)\s+/i
    );

    if (definitionMatch) {
      const topic = definitionMatch[1].trim();

      return {
        question: `What is ${topic}?`,
        answer: sentence
      };
    }

    return {
      question: `What is an important point about: "${sentence.slice(0, 55)}..."?`,
      answer: sentence
    };
  });

  return generatedCards;
}

export default function Flashcards({ materialText, materialName }) {
  const [cards, setCards] = useState(() => {
    try {
      const saved = localStorage.getItem('studybuilder-flashcards');
      return saved ? JSON.parse(saved) : sampleCards;
    } catch {
      return sampleCards;
    }
  });

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [known, setKnown] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('studybuilder-flashcards-known') || '[]'
      );
    } catch {
      return [];
    }
  });

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [notice, setNotice] = useState('');

  // Save flashcards.
  useEffect(() => {
    localStorage.setItem(
      'studybuilder-flashcards',
      JSON.stringify(cards)
    );
  }, [cards]);

  // Save revision progress.
  useEffect(() => {
    localStorage.setItem(
      'studybuilder-flashcards-known',
      JSON.stringify(known)
    );
  }, [known]);

  // Generate flashcards whenever new PDF text arrives.
  useEffect(() => {
    if (!materialText || !materialText.trim()) return;

    const generatedCards = createCardsFromText(materialText);

    if (generatedCards.length === 0) {
      setNotice('Not enough readable text to create flashcards.');
      return;
    }

    setCards(generatedCards);
    setKnown([]);
    setIndex(0);
    setFlipped(false);

    setNotice(
      `${generatedCards.length} flashcards generated from ${materialName || 'your PDF'}!`
    );
  }, [materialText, materialName]);

  const currentCard = cards[index];

  function changeCard(nextIndex) {
    setIndex(nextIndex);
    setFlipped(false);
    setNotice('');
  }

  function addCard(event) {
    event.preventDefault();

    if (!question.trim() || !answer.trim()) {
      setNotice('Enter both a question and an answer.');
      return;
    }

    setCards(previous => [
      ...previous,
      {
        question: question.trim(),
        answer: answer.trim()
      }
    ]);

    setQuestion('');
    setAnswer('');
    setNotice('Flashcard added successfully!');
  }

  function shuffleCards() {
    const shuffled = [...cards];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    setCards(shuffled);
    setKnown([]);
    setIndex(0);
    setFlipped(false);
    setNotice('Flashcards shuffled!');
  }

  function markKnown() {
    if (!known.includes(index)) {
      setKnown(previous => [...previous, index]);
    }

    if (index < cards.length - 1) {
      changeCard(index + 1);
    } else {
      setNotice('Great work! You reached the last card.');
    }
  }

  function resetProgress() {
    setKnown([]);
    setIndex(0);
    setFlipped(false);
    setNotice('Revision progress reset.');
  }

  return (
    <section className="section flashcards-section" id="flashcards">
      <div className="section-heading">
        <div>
          <h2><Layers size={23} /> Smart Flashcards</h2>
          <p>Learn concepts, flip cards, and track your revision.</p>
        </div>
      </div>

      <div className="flashcards-panel">
        {materialName && (
          <p className="summary-source">
            <Sparkles size={15} /> Material: {materialName}
          </p>
        )}

        <div className="flashcards-topline">
          <span>
            Card {cards.length ? index + 1 : 0} of {cards.length}
          </span>
          <span>
            Known: {known.length} / {cards.length}
          </span>
        </div>

        <div className="flashcards-progress">
          <div
            style={{
              width: `${
                cards.length
                  ? (known.length / cards.length) * 100
                  : 0
              }%`
            }}
          />
        </div>

        {currentCard ? (
          <button
            type="button"
            className={`flashcard ${flipped ? 'is-flipped' : ''}`}
            onClick={() => setFlipped(previous => !previous)}
            aria-label="Flip flashcard to reveal the answer"
          >
            <span className="flashcard-icon">
              {flipped ? <BookOpen size={25} /> : <Layers size={25} />}
            </span>

            <span className="flashcard-label">
              {flipped ? 'ANSWER' : 'QUESTION'}
            </span>

            <span className="flashcard-content">
              {flipped ? currentCard.answer : currentCard.question}
            </span>

            <span className="flashcard-hint">
              Click the card to{' '}
              {flipped ? 'see the question' : 'reveal the answer'}
            </span>
          </button>
        ) : (
          <p>No flashcards available yet. Upload a PDF or create your own card.</p>
        )}

        <div className="flashcards-actions">
          <button
            type="button"
            onClick={() => changeCard(Math.max(0, index - 1))}
            disabled={index === 0 || cards.length === 0}
          >
            <ChevronLeft size={18} /> Previous
          </button>

          <button
            type="button"
            onClick={shuffleCards}
            disabled={cards.length < 2}
          >
            <Shuffle size={17} /> Shuffle
          </button>

          <button
            type="button"
            onClick={markKnown}
            disabled={!currentCard || known.includes(index)}
          >
            <BookOpen size={17} /> I know this
          </button>

          <button
            type="button"
            onClick={() =>
              changeCard(Math.min(cards.length - 1, index + 1))
            }
            disabled={index >= cards.length - 1}
          >
            Next <ChevronRight size={18} />
          </button>
        </div>

        <button
          type="button"
          className="flashcards-reset"
          onClick={resetProgress}
        >
          <RotateCcw size={16} /> Reset progress
        </button>

        {notice && (
          <p className="flashcards-notice">{notice}</p>
        )}
      </div>

      <form className="flashcard-create-form" onSubmit={addCard}>
        <h3>Create your own flashcard</h3>

        <label htmlFor="flashcard-question">Question</label>
        <input
          id="flashcard-question"
          value={question}
          onChange={event => setQuestion(event.target.value)}
          placeholder="Enter a question"
        />

        <label htmlFor="flashcard-answer">Answer</label>
        <textarea
          id="flashcard-answer"
          rows={3}
          value={answer}
          onChange={event => setAnswer(event.target.value)}
          placeholder="Enter the answer"
        />

        <button type="submit">Add flashcard</button>
      </form>

      <p className="flashcards-demo-note">
        Demo mode: flashcards are generated using simple text rules.
        Your cards and revision progress are saved in this browser.
      </p>
    </section>
  );
}