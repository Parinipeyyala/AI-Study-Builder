import React, { useEffect, useState } from 'react';
import { Send, Bot, User, RotateCcw, FileText } from 'lucide-react';

const demoReplies = [
  {
    keywords: ['java', 'oop', 'object oriented'],
    answer:
      'Java is an object-oriented programming language. Its four main OOP principles are Encapsulation, Inheritance, Polymorphism, and Abstraction.\n\nExample: A Car class can have properties such as color and speed, and methods such as start() and stop().'
  },
  {
    keywords: ['array', 'arrays'],
    answer:
      'An array stores multiple values of the same data type in a single variable.\n\nExample in Java:\nint[] marks = {80, 90, 75};\n\nUse marks[0] to access the first element. Java array indexing starts at 0.'
  },
  {
    keywords: ['react', 'component', 'usestate'],
    answer:
      'React is a JavaScript library for building user interfaces. Components are reusable parts of a page. The useState Hook lets a component remember information and update its display when that information changes.'
  },
  {
    keywords: ['exam', 'study', 'prepare'],
    answer:
      'Here is a simple study plan:\n\n1. Review one topic for 25 minutes.\n2. Write short notes.\n3. Practise 5 questions.\n4. Take a 5-minute break.\n5. Revise the topic before sleeping.'
  },
  {
    keywords: ['hello', 'hi', 'hey'],
    answer:
      'Hi! 👋 Welcome to your AI Study Builder demo. Ask me about your uploaded PDF, Java, arrays, React, or exam preparation.'
  }
];

const stopWords = new Set([
  'what', 'is', 'are', 'the', 'a', 'an', 'of', 'in', 'on',
  'to', 'for', 'and', 'or', 'how', 'why', 'explain', 'tell',
  'me', 'about', 'define', 'describe', 'with', 'from', 'this',
  'that', 'does', 'do', 'can', 'you', 'please', 'give'
]);

function getPDFReply(question, materialText) {
  if (!materialText || !materialText.trim()) return null;

  const words = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !stopWords.has(word));

  if (words.length === 0) return null;

  const sentences = materialText
    .replace(/--- Page \d+ ---/g, '')
    .replace(/\s+/g, ' ')
    .split(/[.!?]+/)
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.length > 20);

  const matches = sentences
    .map(sentence => {
      const lowerSentence = sentence.toLowerCase();

      const score = words.reduce((total, word) => {
        return total + (lowerSentence.includes(word) ? 1 : 0);
      }, 0);

      return { sentence, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (matches.length === 0) return null;

  const relevantSentences = matches
    .slice(0, 3)
    .map(item => item.sentence);

  return (
    'I found these relevant points in your uploaded study material:\n\n' +
    relevantSentences.map((sentence, index) =>
      `${index + 1}. ${sentence}`
    ).join('\n\n')
  );
}

function getDemoReply(message, materialText) {
  const pdfAnswer = getPDFReply(message, materialText);

  if (pdfAnswer) return pdfAnswer;

  const text = message.toLowerCase();

  const match = demoReplies.find(item =>
    item.keywords.some(keyword =>
      text.includes(keyword.toLowerCase())
    )
  );

  return match
    ? match.answer
    : materialText
      ? 'I could not find a matching point in your uploaded PDF. Try using important words from your study material in your question.'
      : 'That is a great study question! This free demo has sample answers for Java, arrays, React, and exam preparation. Upload a PDF to ask questions about your own study material.';
}

export default function AITutor({ materialText, materialName }) {
  const welcomeMessage =
    'Hi! 👋 I am your Study Buddy. Ask me about Java, arrays, React, or your uploaded study material.\n\nDemo mode is active — no API credits are needed.';

  const [messages, setMessages] = useState([
    { role: 'assistant', content: welcomeMessage }
  ]);

  const [input, setInput] = useState('');

  useEffect(() => {
    if (materialText && materialText.trim()) {
      setMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          content: `Your PDF "${materialName || 'study material'}" is ready! You can now ask questions about its contents.`
        }
      ]);
    }
  }, [materialText, materialName]);

  function sendMessage(event) {
    event.preventDefault();

    const question = input.trim();
    if (!question) return;

    const reply = getDemoReply(question, materialText);

    setMessages(previous => [
      ...previous,
      { role: 'user', content: question },
      { role: 'assistant', content: reply }
    ]);

    setInput('');
  }

  function resetChat() {
    setMessages([
      { role: 'assistant', content: welcomeMessage }
    ]);
  }

  return (
    <section className="demo-tutor">
      <div className="demo-tutor-header">
        <div>
          <h2><Bot size={22} /> AI Study Tutor</h2>
          <p>Free demo · No API required</p>
          {materialText && (
            <p>
              <FileText size={14} /> PDF connected: {materialName || 'Study material'}
            </p>
          )}
        </div>

        <button type="button" onClick={resetChat} title="Reset chat">
          <RotateCcw size={17} /> Reset
        </button>
      </div>

      <div className="demo-chat-messages" aria-live="polite">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`demo-message ${message.role}`}
          >
            {message.role === 'assistant' ? (
              <Bot size={20} />
            ) : (
              <User size={20} />
            )}

            <p style={{ whiteSpace: 'pre-line' }}>
              {message.content}
            </p>
          </div>
        ))}
      </div>

      <form className="demo-chat-form" onSubmit={sendMessage}>
        <input
          value={input}
          onChange={event => setInput(event.target.value)}
          placeholder="Ask a question about your PDF..."
          aria-label="Your study question"
        />

        <button type="submit" disabled={!input.trim()}>
          <Send size={18} /> Send
        </button>
      </form>
    </section>
  );
}