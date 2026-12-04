import SmartSearch from './SmartSearch.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import PDFReportExport from './PDFReportExport.jsx';
import PDFQuestionAnswer from './PDFQuestionAnswer.jsx';
import AchievementBadges from './AchievementBadges.jsx';
import WeakTopicDetector from './WeakTopicDetector.jsx';
import NotesExporter from './NotesExporter.jsx';
import StudyChecklist from './StudyChecklist.jsx';
import MaterialAnalyzer from './MaterialAnalyzer.jsx';
import StudyCalendar from './StudyCalendar.jsx';
import BackupRestore from './BackupRestore.jsx';
import Achievements from './Achievements.jsx';
import BookmarkManager from './BookmarkManager.jsx';
import ExamCountdown from './ExamCountdown.jsx';
import StudyAnalytics from './StudyAnalytics.jsx';
import StudySessionHistory from './StudySessionHistory.jsx';
import SyllabusTracker from './SyllabusTracker.jsx';
import ImportantTopics from './ImportantTopics.jsx';
import NotesOrganizer from './NotesOrganizer.jsx';
import ExamPreparationDashboard from './ExamPreparationDashboard.jsx';
import SmartStudyCalendar from './SmartStudyCalendar.jsx';
import SmartRevisionTracker from './SmartRevisionTracker.jsx';
import PomodoroAnalytics from './PomodoroAnalytics.jsx';
import PomodoroTimer from './PomodoroTimer.jsx';
import SmartSchedule from './SmartSchedule.jsx';
import StudyStreak from './StudyStreak.jsx';
import RevisionReminder from './RevisionReminder.jsx';
import SubjectProgress from './SubjectProgress.jsx';
import StudyReport from './StudyReport.jsx';
import WeeklyProgress from './WeeklyProgress.jsx';
import PerformanceDashboard from './PerformanceDashboard.jsx';
import StudyPlanner from './StudyPlanner.jsx';
import Flashcards from './Flashcards.jsx';
import QuestionGenerator from './QuestionGenerator.jsx';
import MaterialUpload from './MaterialUpload.jsx';
import MCQQuiz from './MCQQuiz.jsx';
import AITutor from './AITutor.jsx';
import SummaryGenerator from './SummaryGenerator.jsx';
import PDFReader from './PDFReader.jsx';
import React, { useState } from 'react';
import {
  BookOpen,
  LayoutDashboard,
  FileText,
  Brain,
  Layers,
  CalendarDays,
  TrendingUp,
  Upload,
  ArrowRight,
  Sparkles,
  Clock,
  Target
} from 'lucide-react';
const features = [
  {
    icon: FileText,
    title: 'Smart Notes',
    description: 'Create quick, detailed and exam-ready summaries.',
    color: 'purple'
  },
  {
    icon: Brain,
    title: 'AI Tutor',
    description: 'Understand difficult concepts with simple explanations.',
    color: 'blue'
  },
  {
    icon: Layers,
    title: 'Flashcards',
    description: 'Remember important concepts with revision cards.',
    color: 'orange'
  },
  {
    icon: Target,
    title: 'Practice Quiz',
    description: 'Test your knowledge with personalized questions.',
    color: 'green'
  }
];

function App() {
  const [pdfText, setPdfText] = useState('');
const [pdfName, setPdfName] = useState('');

function handlePDFText(text, name) {
  setPdfText(text);
  setPdfName(name);
}
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><BookOpen size={25} /></div>
          <div>
            <h2>StudyBuilder</h2>
            <p>LEARN SMARTER</p>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav className="navigation">
          <a className="nav-item active" href="#dashboard">
            <LayoutDashboard size={19} /> Dashboard
          </a>
          <a className="nav-item" href="#materials">
            <FileText size={19} /> My Materials
          </a>
          <a className="nav-item" href="#tutor">
            <Brain size={19} /> AI Tutor
          </a>
          <a className="nav-item" href="#flashcards">
            <Layers size={19} /> Flashcards
          </a>
          <a className="nav-item" href="#planner">
            <CalendarDays size={19} /> Study Planner
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-icon"><Sparkles size={20} /></div>
          <h3>Your learning journey</h3>
          <p>Small steps every day lead to big results.</p>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <p className="breadcrumb">WORKSPACE / DASHBOARD</p>
            <h2>My Dashboard</h2>
          </div>
          <div className="avatar">S</div>
        </header>

        <section className="welcome">
          <div className="welcome-text">
            <span className="eyebrow"><Sparkles size={15} /> YOUR PERSONAL AI STUDY SPACE</span>
            <h1>Learn smarter.<br />Achieve more.</h1>
            <p>Your personal learning assistant for notes, quizzes, revision and exam preparation.</p>
            <a className="primary-button" href="#materials">
              Start learning <ArrowRight size={18} />
            </a>
          </div>
          <div className="welcome-art">
            <div className="art-circle"><BookOpen size={75} strokeWidth={1.3} /></div>
            <div className="floating-card"><Brain size={19} /> AI-powered learning</div>
            <div className="floating-card second"><TrendingUp size={19} /> Learn at your pace</div>
          </div>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <h2>Your learning tools</h2>
              <p>Everything you need to prepare for your exams.</p>
            </div>
          </div>

          <div className="feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article className="feature-card" key={feature.title}>
                  <div className={`feature-icon ${feature.color}`}>
                    <Icon size={23} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <a href="#materials" className="card-link">
                    Explore <ArrowRight size={15} />
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        <MaterialUpload />
        <PDFReader onTextExtracted={handlePDFText} />
        <PDFQuestionAnswer
  materialText={pdfText}
  materialName={pdfName}
/>
        <SummaryGenerator
  materialText={pdfText}
  materialName={pdfName}
/>
        <QuestionGenerator
  materialText={pdfText}
  materialName={pdfName}
/>
        <Flashcards
  materialText={pdfText}
  materialName={pdfName}
/>
        <StudyPlanner/>
        <WeakTopicDetector />
        <AchievementBadges />
        <PerformanceDashboard />
        <WeeklyProgress />
        <StudyReport />
        <PDFReportExport />
        <SubjectProgress />
        <RevisionReminder />
        <StudyStreak />
        <SmartSchedule />
        <PomodoroTimer />
        <StudySessionHistory />
        <StudyAnalytics />
        <ExamCountdown />
        <NotesOrganizer
  materialText={pdfText}
  materialName={pdfName}
/>
        <ImportantTopics />
        <BookmarkManager />
        <Achievements />
        <BackupRestore />
        <StudyCalendar />
        <SmartSearch
  materialText={pdfText}
  materialName={pdfName}
/>
<MaterialAnalyzer
  materialText={pdfText}
  materialName={pdfName}
/>
<StudyChecklist />
<NotesExporter />
        <SyllabusTracker />
        <PomodoroAnalytics />
        <SmartRevisionTracker />
        <SmartStudyCalendar />
        <ExamPreparationDashboard />
        <AITutor
  materialText={pdfText}
  materialName={pdfName}
/>
        <MCQQuiz
  materialText={pdfText}
  materialName={pdfName}
/>
        <ThemeToggle />
        <footer className="footer">
          <span><Clock size={15} /> Your journey, your pace.</span>
          <span>AI Study Builder · Built for better learning</span>
        </footer>
      </main>
    </div>
  );
}

export default App;