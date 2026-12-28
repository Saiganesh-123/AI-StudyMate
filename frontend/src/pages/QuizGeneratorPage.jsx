import React, { useEffect, useState } from 'react';
import {
  FileQuestion,
  Sparkles,
  CheckCircle2,
  XCircle,
  Trophy,
  Clock,
  ArrowRight,
  RotateCcw,
  Trash2,
  Play,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { quizApi, subjectApi } from '../api/services';
import { getApiErrorMessage } from '../api/axiosClient';
import {
  PageHeader,
  Card,
  Button,
  Input,
  Select,
  Badge,
  EmptyState,
  Skeleton,
} from '../components/common/UI';
import { AiBanner } from '../components/common/AiBanner';
import { ConfirmDialog } from '../components/common/Modal';
import { DIFFICULTY_STYLES, formatDate, formatDuration } from '../utils/formatters';

export default function QuizGeneratorPage() {
  const [subjects, setSubjects] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    subjectId: '',
    subjectName: '',
    topicName: '',
    difficulty: 'MEDIUM',
    questionCount: 5,
  });
  const [generating, setGenerating] = useState(false);

  // Active quiz state
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [startedAt, setStartedAt] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = async () => {
    try {
      const [subList, quizList, attemptList] = await Promise.all([
        subjectApi.list(),
        quizApi.list(),
        quizApi.history(),
      ]);
      setSubjects(subList);
      setQuizzes(quizList);
      setHistory(attemptList);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load quiz data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubjectPick = (e) => {
    const id = e.target.value;
    const found = subjects.find((s) => String(s.id) === id);
    setForm((prev) => ({
      ...prev,
      subjectId: id,
      subjectName: found ? found.name : prev.subjectName,
    }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.subjectName.trim()) {
      toast.error('Please select or enter a subject name.');
      return;
    }
    setGenerating(true);
    try {
      const quiz = await quizApi.generate({
        subjectId: form.subjectId ? Number(form.subjectId) : null,
        subjectName: form.subjectName.trim(),
        topicName: form.topicName.trim(),
        difficulty: form.difficulty,
        questionCount: Number(form.questionCount),
      });
      toast.success('Quiz generated! Good luck!');
      startQuiz(quiz);
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not generate quiz.'));
    } finally {
      setGenerating(false);
    }
  };

  const startQuiz = (quiz) => {
    setResult(null);
    setActiveQuiz(quiz);
    setAnswers(new Array(quiz.questions.length).fill(null));
    setStartedAt(Date.now());
  };

  const openSavedQuiz = async (quizId) => {
    try {
      const quiz = await quizApi.get(quizId);
      startQuiz(quiz);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not open quiz.'));
    }
  };

  const handleSelectOption = (qIndex, optionIndex) => {
    setAnswers((prev) => {
      const copy = [...prev];
      copy[qIndex] = optionIndex;
      return copy;
    });
  };

  const handleSubmit = async () => {
    if (answers.some((a) => a === null)) {
      toast.error('Please answer every question before submitting.');
      return;
    }
    setSubmitting(true);
    const durationSeconds = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 0;
    try {
      const res = await quizApi.submit(activeQuiz.id, {
        selectedOptionIndices: answers,
        durationSeconds,
      });
      setResult(res);
      toast.success(`Quiz graded! Score: ${res.score}/${res.totalQuestions} (${res.percentage}%)`);
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not submit quiz.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteQuiz = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await quizApi.remove(deleteId);
      toast.success('Quiz deleted.');
      if (activeQuiz?.id === deleteId) {
        setActiveQuiz(null);
        setResult(null);
      }
      setDeleteId(null);
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete quiz.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="AI Quiz Generator"
        subtitle="Generate multiple-choice quizzes, evaluate understanding automatically, and review detailed explanations."
        action={
          activeQuiz && (
            <Button
              variant="secondary"
              onClick={() => {
                setActiveQuiz(null);
                setResult(null);
              }}
            >
              Back to Generator
            </Button>
          )
        }
      />

      <AiBanner feature="AI quiz generation" />

      {/* Result Review View */}
      {result ? (
        <div className="space-y-6">
          <Card className="p-6 sm:p-8 bg-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-amber-300 mb-3">
                <Trophy className="w-4 h-4" />
                Quiz Complete
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">{result.topicName}</h2>
              <p className="text-sm text-slate-300 mt-1">
                {result.subjectName} · {result.difficulty} · Completed in {formatDuration(result.durationSeconds)}
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-4xl font-display font-extrabold text-emerald-400 tabular-nums">
                  {Number(result.percentage).toFixed(0)}%
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  {result.score} / {result.totalQuestions} correct
                </p>
              </div>
              <Button variant="secondary" onClick={() => startQuiz(activeQuiz)}>
                <RotateCcw className="w-4 h-4" />
                Retake
              </Button>
            </div>
          </Card>

          <div className="space-y-4">
            {result.results.map((r) => (
              <Card key={r.questionId} className="p-6">
                <div className="flex items-start gap-3">
                  {r.correct ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-ink-400">
                      Question {r.questionOrder}
                    </p>
                    <h3 className="text-base font-semibold text-ink-900 mt-1">{r.questionText}</h3>
                    <div className="mt-4 grid sm:grid-cols-2 gap-2.5">
                      {r.options.map((opt, idx) => {
                        const isCorrect = idx === r.correctOptionIndex;
                        const isSelected = idx === r.selectedOptionIndex;
                        let style = 'border-slate-200 bg-slate-50 text-ink-700';
                        if (isCorrect) style = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold';
                        else if (isSelected && !isCorrect)
                          style = 'border-rose-300 bg-rose-50 text-rose-900 font-semibold';
                        return (
                          <div key={idx} className={`px-3.5 py-2.5 rounded-xl border text-sm ${style}`}>
                            <span className="font-mono text-xs mr-2">{String.fromCharCode(65 + idx)}.</span>
                            {opt}
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 p-3.5 rounded-xl bg-brand-50/70 border border-brand-100 text-xs text-ink-700 leading-relaxed">
                      <span className="font-bold text-brand-800">Explanation: </span>
                      {r.explanation}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : activeQuiz ? (
        /* Interactive Quiz Taking View */
        <div className="max-w-3xl mx-auto space-y-5">
          <Card className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink-900">{activeQuiz.topicName}</h2>
              <p className="text-xs text-ink-500">
                {activeQuiz.subjectName} · {activeQuiz.questions.length} questions
              </p>
            </div>
            <Badge className={DIFFICULTY_STYLES[activeQuiz.difficulty]}>{activeQuiz.difficulty}</Badge>
          </Card>

          {activeQuiz.questions.map((q, qIdx) => (
            <Card key={q.id} className="p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Question {q.questionOrder} of {activeQuiz.questions.length}
              </p>
              <h3 className="text-base font-semibold text-ink-900 mt-1.5 leading-snug">{q.questionText}</h3>
              <div className="mt-4 space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[qIdx] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(qIdx, optIdx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-center gap-3 ${
                        selected
                          ? 'border-brand-600 bg-brand-50 text-brand-900 font-semibold ring-2 ring-brand-500/20'
                          : 'border-slate-200 bg-white text-ink-700 hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                          selected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-ink-500'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          ))}

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-medium text-ink-500">
              {answers.filter((a) => a !== null).length} / {activeQuiz.questions.length} answered
            </span>
            <Button onClick={handleSubmit} loading={submitting} size="lg">
              Submit &amp; Evaluate
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        /* Generator + Saved Quizzes + History */
        <div className="grid xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-ink-900">Generate a Custom Quiz</h2>
              </div>

              <form onSubmit={handleGenerate} className="space-y-4">
                {subjects.length > 0 && (
                  <Select label="Link Saved Subject (Optional)" value={form.subjectId} onChange={handleSubjectPick}>
                    <option value="">— Enter manually below —</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                )}

                <Input
                  label="Subject Name"
                  required
                  placeholder="e.g. Database Management Systems"
                  value={form.subjectName}
                  onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
                />
                <Input
                  label="Topic"
                  required
                  placeholder="e.g. Normalization (1NF to BCNF)"
                  value={form.topicName}
                  onChange={(e) => setForm({ ...form, topicName: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Select
                    label="Difficulty"
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </Select>
                  <Input
                    label="Questions (3–15)"
                    type="number"
                    min="3"
                    max="15"
                    required
                    value={form.questionCount}
                    onChange={(e) => setForm({ ...form, questionCount: e.target.value })}
                  />
                </div>

                <Button type="submit" loading={generating} className="w-full" size="lg">
                  <Sparkles className="w-4 h-4" />
                  {generating ? 'Generating Quiz…' : 'Generate MCQ Quiz'}
                </Button>
              </form>
            </Card>
          </div>

          <div className="xl:col-span-7 space-y-6">
            {/* Saved Quizzes */}
            <Card className="p-6">
              <h2 className="text-base font-bold text-ink-900 mb-4">Saved Quizzes ({quizzes.length})</h2>
              {loading ? (
                <div className="space-y-2.5">
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                </div>
              ) : quizzes.length === 0 ? (
                <EmptyState
                  icon={FileQuestion}
                  title="No quizzes generated yet"
                  description="Create your first AI-powered multiple-choice quiz to test mastery and track scores."
                />
              ) : (
                <div className="space-y-2.5">
                  {quizzes.map((q) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-ink-900 truncate">{q.topicName}</p>
                          <Badge className={DIFFICULTY_STYLES[q.difficulty]}>{q.difficulty}</Badge>
                        </div>
                        <p className="text-xs text-ink-500 mt-1">
                          {q.subjectName} · {q.questionCount} Qs · {q.attemptCount} attempt
                          {q.attemptCount === 1 ? '' : 's'}
                          {q.bestPercentage !== null && ` · Best ${Number(q.bestPercentage).toFixed(0)}%`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button variant="soft" size="sm" onClick={() => openSavedQuiz(q.id)}>
                          <Play className="w-3.5 h-3.5" />
                          Take Quiz
                        </Button>
                        <button
                          onClick={() => setDeleteId(q.id)}
                          className="p-1.5 rounded-lg text-ink-400 hover:text-rose-600 hover:bg-rose-50"
                          aria-label="Delete quiz"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Attempt History */}
            <Card className="p-6">
              <h2 className="text-base font-bold text-ink-900 mb-4">Attempt History ({history.length})</h2>
              {history.length === 0 ? (
                <p className="text-sm text-ink-500 py-4 text-center">Completed quiz attempts will appear here.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-ink-400">
                        <th className="py-2.5 pr-4">Quiz</th>
                        <th className="py-2.5 pr-4">Score</th>
                        <th className="py-2.5 pr-4">Duration</th>
                        <th className="py-2.5">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {history.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-ink-900">{a.topicName}</p>
                            <p className="text-xs text-ink-500">{a.subjectName}</p>
                          </td>
                          <td className="py-3 pr-4 tabular-nums">
                            <Badge
                              className={
                                Number(a.percentage) >= 75
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : Number(a.percentage) >= 50
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }
                            >
                              {a.score}/{a.totalQuestions} ({Number(a.percentage).toFixed(0)}%)
                            </Badge>
                          </td>
                          <td className="py-3 pr-4 text-xs text-ink-500 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatDuration(a.durationSeconds)}
                            </span>
                          </td>
                          <td className="py-3 text-xs text-ink-500">{formatDate(a.completedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteQuiz}
        loading={deleting}
        title="Delete Quiz?"
        message="This will permanently delete the quiz and all associated attempt records."
      />
    </div>
  );
}
