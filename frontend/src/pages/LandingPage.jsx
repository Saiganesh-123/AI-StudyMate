import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ArrowRight,
  CalendarClock,
  Sparkles,
  FileQuestion,
  BarChart3,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Target,
  Zap,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: BookOpen,
    title: 'Structured Subject Hub',
    desc: 'Organize courses, syllabi, and topics with difficulty ratings, deadlines, and real-time completion tracking.',
    color: 'bg-brand-50 text-brand-600 border-brand-100',
  },
  {
    icon: CalendarClock,
    title: 'AI Study Planner',
    desc: 'Turn exam dates and daily availability into realistic, day-by-day study schedules with revision blocks and breaks.',
    color: 'bg-sky-50 text-sky-600 border-sky-100',
  },
  {
    icon: Sparkles,
    title: 'AI Learning Assistant',
    desc: 'Ask academic questions, unpack difficult concepts with analogies, and summarize notes in persistent chat threads.',
    color: 'bg-purple-50 text-purple-600 border-purple-100',
  },
  {
    icon: FileQuestion,
    title: 'AI Quiz Generator',
    desc: 'Generate tailored multiple-choice assessments with automatic scoring, explanations, and full attempt history.',
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    icon: BarChart3,
    title: 'Learning Analytics',
    desc: 'Visualize study hours, quiz trajectories, streaks, and subject mastery backed directly by your database logs.',
    color: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Architecture',
    desc: 'BCrypt password hashing, stateless JWT authentication, validated REST APIs, and server-side AI key isolation.',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
  },
];

const steps = [
  {
    num: '01',
    title: 'Map Your Academic Load',
    desc: 'Add your enrolled subjects, break them into topics, assign difficulty levels, and set target completion dates.',
  },
  {
    num: '02',
    title: 'Plan & Learn With AI',
    desc: 'Generate structured exam schedules, chat through tough concepts, and summarize chapters from one workspace.',
  },
  {
    num: '03',
    title: 'Test, Track, Improve',
    desc: 'Take AI-generated quizzes, inspect explanations, log study sessions, and follow data-driven recommendations.',
  },
];

const benefits = [
  { icon: Clock, label: 'Cut planning fatigue with automated schedules' },
  { icon: Target, label: 'Focus on high-priority and difficult topics first' },
  { icon: Zap, label: 'Active recall built in via instant MCQ quizzes' },
  { icon: TrendingUp, label: 'Honest metrics that reflect real daily effort' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-white text-ink-900">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm shadow-brand-600/25">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">AI StudyMate</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-500">
            <a href="#features" className="hover:text-ink-900 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-ink-900 transition-colors">
              How It Works
            </a>
            <a href="#benefits" className="hover:text-ink-900 transition-colors">
              Benefits
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-ink-700 hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm shadow-brand-600/25"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-100">
        <div className="absolute inset-0 hero-dot-grid opacity-55 pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-brand-50/60 to-transparent pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-xs font-semibold mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                Intelligent Academic Learning Platform
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-ink-900">
                Study smarter, plan clearly, and{' '}
                <span className="text-brand-600">master every exam.</span>
              </h1>
              <p className="mt-6 text-lg text-ink-500 leading-relaxed max-w-xl">
                AI StudyMate unifies subject management, personalized AI study schedules, an interactive concept tutor,
                automated quizzes, and real-time progress analytics inside one calm, focused workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-all shadow-lg shadow-brand-600/25"
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Create Free Student Account'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-ink-700 border border-slate-200 text-sm font-semibold hover:bg-slate-50 transition-colors"
                >
                  Explore Platform
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-ink-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Full Spring Boot + MySQL Backend
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  JWT-Protected Student Data
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Server-Side AI Integration
                </span>
              </div>
            </div>

            {/* Platform Preview Mockup (Illustrative Workspace Architecture) */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-slate-900 p-2.5 shadow-2xl shadow-slate-900/20 border border-slate-800">
                <div className="rounded-2xl bg-canvas overflow-hidden border border-slate-200/70">
                  <div className="h-9 bg-white border-b border-slate-200 px-4 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <span className="text-[11px] font-medium text-ink-400">Preview · AI StudyMate Workspace</span>
                    <span className="w-10" />
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-white rounded-xl p-3.5 border border-slate-200/80">
                        <p className="text-[11px] font-medium text-ink-400">Focus Workflow</p>
                        <p className="text-lg font-bold text-ink-900 mt-0.5">Subjects</p>
                        <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full w-4/5 bg-brand-600 rounded-full" />
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-3.5 border border-slate-200/80">
                        <p className="text-[11px] font-medium text-ink-400">AI Planning</p>
                        <p className="text-lg font-bold text-ink-900 mt-0.5">Schedules</p>
                        <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full w-3/4 bg-sky-500 rounded-full" />
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-3.5 border border-slate-200/80">
                        <p className="text-[11px] font-medium text-ink-400">Active Recall</p>
                        <p className="text-lg font-bold text-ink-900 mt-0.5">Quizzes</p>
                        <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full w-11/12 bg-emerald-500 rounded-full" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 border border-slate-200/80 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-ink-900">Adaptive Study Pipeline</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-100">
                          Live DB Sync
                        </span>
                      </div>
                      {[
                        { label: 'Organize subjects & topic difficulty', bar: 'w-full', color: 'bg-brand-600' },
                        { label: 'Generate exam schedule with breaks', bar: 'w-4/5', color: 'bg-sky-500' },
                        { label: 'Review with AI tutor & MCQ quizzes', bar: 'w-3/4', color: 'bg-emerald-500' },
                      ].map((row) => (
                        <div key={row.label} className="space-y-1">
                          <p className="text-xs text-ink-600">{row.label}</p>
                          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div className={`h-full ${row.bar} ${row.color} rounded-full`} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-brand-600 rounded-xl p-4 text-white flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-brand-100">AI Tutor · Always Grounded</p>
                        <p className="text-sm font-bold mt-0.5">Explain, summarize & quiz on demand</p>
                      </div>
                      <Sparkles className="w-7 h-7 text-brand-200 shrink-0" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Introduction */}
      <section className="py-16 bg-canvas border-b border-slate-200/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-3">Why AI StudyMate</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
            Built for how modern students actually learn
          </h2>
          <p className="mt-4 text-base text-ink-500 leading-relaxed">
            Juggling scattered notes, spreadsheets, flashcard apps, and generic chat windows kills momentum. AI StudyMate
            brings your syllabus, schedule, explanations, assessments, and progress analytics together in a single
            cohesive full-stack platform designed for deep focus and measurable mastery.
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">Core Modules</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink-900">
              Everything you need from syllabus to exam day
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="group p-6 rounded-2xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-ink-900">{title}</h3>
                <p className="mt-2 text-sm text-ink-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-canvas border-y border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">How It Works</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink-900">
              Three steps to a calmer, sharper study routine
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-card">
                <span className="font-display text-3xl font-extrabold text-brand-600/25">{step.num}</span>
                <h3 className="mt-3 text-lg font-bold text-ink-900">{step.title}</h3>
                <p className="mt-2 text-sm text-ink-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 lg:p-14 grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-3">Student Outcomes</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Replace cramming with structured clarity
              </h2>
              <p className="mt-4 text-slate-300 leading-relaxed">
                Every action you take — completing a topic, finishing a planned study block, or taking a quiz — updates
                your dashboard and analytics immediately so you always know exactly where you stand.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {benefits.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm space-y-2.5"
                >
                  <div className="w-9 h-9 rounded-xl bg-brand-500/20 text-brand-300 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="text-sm font-medium text-slate-100 leading-snug">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-canvas border-t border-slate-200/60">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink-900">
            Ready to elevate your semester?
          </h2>
          <p className="mt-4 text-base text-ink-500">
            Create your account in seconds and organize your entire academic workflow in one place.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-all shadow-lg shadow-brand-600/25"
            >
              {isAuthenticated ? 'Open Workspace' : 'Start Learning Free'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-sm text-ink-900">AI StudyMate</span>
          </div>
          <p className="text-xs text-ink-500">
            Built with React, Vite, Tailwind CSS, Spring Boot 3, Java 21 &amp; MySQL 8.
          </p>
          <div className="flex items-center gap-4 text-xs font-medium text-ink-500">
            <Link to="/login" className="hover:text-ink-900">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-ink-900">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
