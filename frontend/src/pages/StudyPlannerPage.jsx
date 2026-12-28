import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  Sparkles,
  CheckCircle2,
  Circle,
  Trash2,
  Clock,
  Coffee,
  Target,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { studyPlanApi } from '../api/services';
import { getApiErrorMessage } from '../api/axiosClient';
import {
  PageHeader,
  Card,
  Button,
  Input,
  Select,
  Textarea,
  Badge,
  ProgressBar,
  EmptyState,
  Skeleton,
} from '../components/common/UI';
import { AiBanner } from '../components/common/AiBanner';
import { ConfirmDialog } from '../components/common/Modal';
import { formatDate, PRIORITY_STYLES, TASK_TYPE_STYLES } from '../utils/formatters';

function defaultExamDate() {
  const d = new Date();
  d.setDate(d.getDate() + 10);
  return d.toISOString().split('T')[0];
}

export default function StudyPlannerPage() {
  const [plans, setPlans] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    subjects: '',
    topics: '',
    examDate: defaultExamDate(),
    dailyStudyHours: 3,
    difficultyLevel: 'MEDIUM',
    preferredSessionMinutes: 45,
  });

  const loadPlans = async (preferId = null) => {
    try {
      const data = await studyPlanApi.list();
      setPlans(data);
      if (preferId) {
        setSelectedId(preferId);
      } else if (data.length > 0 && !data.some((p) => p.id === selectedId)) {
        setSelectedId(data[0].id);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load study plans.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activePlan = useMemo(() => plans.find((p) => p.id === selectedId) || null, [plans, selectedId]);

  const tasksByDay = useMemo(() => {
    if (!activePlan) return [];
    const groups = new Map();
    activePlan.tasks.forEach((task) => {
      const key = task.dayNumber;
      if (!groups.has(key)) groups.set(key, { dayNumber: key, date: task.scheduledDate, tasks: [] });
      groups.get(key).tasks.push(task);
    });
    return Array.from(groups.values()).sort((a, b) => a.dayNumber - b.dayNumber);
  }, [activePlan]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const created = await studyPlanApi.generate({
        ...form,
        dailyStudyHours: Number(form.dailyStudyHours),
        preferredSessionMinutes: Number(form.preferredSessionMinutes),
      });
      toast.success('Personalized AI study plan generated and saved!');
      await loadPlans(created.id);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to generate study plan.'));
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = async (task) => {
    try {
      await studyPlanApi.toggleTask(task.id, !task.completed);
      await loadPlans(activePlan?.id);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update task.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await studyPlanApi.remove(deleteId);
      toast.success('Study plan deleted.');
      setDeleteId(null);
      setSelectedId(null);
      await loadPlans();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete study plan.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="AI Study Planner"
        subtitle="Generate structured, exam-ready schedules with daily tasks, priorities, revision sessions, and breaks."
      />

      <AiBanner feature="AI study plan generation" />

      <div className="grid xl:grid-cols-12 gap-6">
        {/* Generator Form */}
        <div className="xl:col-span-4 space-y-5">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-ink-900">Create New Plan</h2>
            </div>

            <form onSubmit={handleGenerate} className="space-y-4">
              <Input
                label="Plan Title (Optional)"
                placeholder="e.g. Midterm Prep Sprint"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <Input
                label="Subjects"
                required
                placeholder="e.g. Algorithms, DBMS, OS"
                value={form.subjects}
                onChange={(e) => setForm({ ...form, subjects: e.target.value })}
              />
              <Textarea
                label="Topics to Cover"
                required
                rows={3}
                placeholder="List chapters or key concepts (e.g. Dynamic Programming, SQL Indexing, Deadlocks)…"
                value={form.topics}
                onChange={(e) => setForm({ ...form, topics: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Exam Date"
                  type="date"
                  required
                  value={form.examDate}
                  onChange={(e) => setForm({ ...form, examDate: e.target.value })}
                />
                <Input
                  label="Hours / Day"
                  type="number"
                  min="0.5"
                  max="14"
                  step="0.5"
                  required
                  value={form.dailyStudyHours}
                  onChange={(e) => setForm({ ...form, dailyStudyHours: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="Difficulty"
                  value={form.difficultyLevel}
                  onChange={(e) => setForm({ ...form, difficultyLevel: e.target.value })}
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </Select>
                <Input
                  label="Session (min)"
                  type="number"
                  min="15"
                  max="180"
                  step="5"
                  required
                  value={form.preferredSessionMinutes}
                  onChange={(e) => setForm({ ...form, preferredSessionMinutes: e.target.value })}
                />
              </div>

              <Button type="submit" loading={generating} className="w-full" size="lg">
                <Sparkles className="w-4 h-4" />
                {generating ? 'Generating Schedule…' : 'Generate Study Plan'}
              </Button>
            </form>
          </Card>

          {/* Saved Plans List */}
          <Card className="p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-400 mb-3">
              Saved Plans ({plans.length})
            </h3>
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-14" />
                <Skeleton className="h-14" />
              </div>
            ) : plans.length === 0 ? (
              <p className="text-xs text-ink-500 py-4 text-center">No saved plans yet.</p>
            ) : (
              <div className="space-y-2">
                {plans.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      selectedId === p.id
                        ? 'bg-brand-50 border-brand-200 shadow-sm'
                        : 'bg-slate-50 border-slate-100 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-ink-900 truncate">{p.title}</p>
                      <Badge
                        className={
                          p.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-brand-50 text-brand-700 border-brand-200'
                        }
                      >
                        {p.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-500 mt-1">
                      Exam {formatDate(p.examDate)} · {p.completedTasks}/{p.totalTasks} tasks
                    </p>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Active Plan Details */}
        <div className="xl:col-span-8">
          {!activePlan ? (
            <Card className="p-12 h-full flex items-center justify-center">
              <EmptyState
                icon={CalendarClock}
                title="No study plan selected"
                description="Enter your subjects, topics, and exam date to generate a personalized AI schedule with revision sessions and smart break intervals."
              />
            </Card>
          ) : (
            <div className="space-y-5">
              <Card className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-ink-900">{activePlan.title}</h2>
                      <Badge className="bg-slate-100 text-slate-700 border-slate-200">
                        {activePlan.difficultyLevel}
                      </Badge>
                    </div>
                    <p className="text-sm text-ink-500 mt-2 leading-relaxed">{activePlan.overview}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteId(activePlan.id)}
                    className="text-rose-600 hover:bg-rose-50 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </Button>
                </div>

                <div className="mt-5 grid sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-[11px] font-semibold uppercase text-ink-400">Exam Date</p>
                    <p className="text-sm font-bold text-ink-900 mt-0.5">{formatDate(activePlan.examDate)}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-[11px] font-semibold uppercase text-ink-400">Daily Pace</p>
                    <p className="text-sm font-bold text-ink-900 mt-0.5">
                      {activePlan.dailyStudyHours}h / day · {activePlan.preferredSessionMinutes}m blocks
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
                    <p className="text-[11px] font-semibold uppercase text-emerald-700">Break Cadence</p>
                    <p className="text-xs font-medium text-emerald-900 mt-0.5 flex items-start gap-1.5">
                      <Coffee className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{activePlan.breakStrategy}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-ink-600">
                    <span>Overall Progress</span>
                    <span className="tabular-nums">
                      {activePlan.completedTasks}/{activePlan.totalTasks} tasks ({activePlan.progressPercent}%)
                    </span>
                  </div>
                  <ProgressBar value={activePlan.progressPercent} color="#4F46E5" />
                </div>

                {activePlan.priorities?.length > 0 && (
                  <div className="mt-5 pt-5 border-t border-slate-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-ink-400 mb-3 flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" />
                      Subject Priorities
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {activePlan.priorities.map((pr, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-ink-900">{pr.subject}</span>
                            <Badge className={PRIORITY_STYLES[pr.priority] || PRIORITY_STYLES.MEDIUM}>
                              {pr.priority}
                            </Badge>
                          </div>
                          <p className="text-xs text-ink-500 mt-1">{pr.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>

              {/* Daily Schedule */}
              {tasksByDay.map((day) => (
                <Card key={day.dayNumber} className="overflow-hidden">
                  <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-bold text-ink-900">Day {day.dayNumber}</span>
                    <span className="text-xs font-medium text-ink-500">{formatDate(day.date)}</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {day.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="p-4 flex items-start gap-3 hover:bg-slate-50/70 transition-colors"
                      >
                        <button
                          onClick={() => handleToggleTask(task)}
                          className="mt-0.5 shrink-0 hover:scale-110 transition-transform"
                          aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                        >
                          {task.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-300 hover:text-brand-500" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p
                              className={`text-sm font-semibold ${
                                task.completed ? 'line-through text-ink-400' : 'text-ink-900'
                              }`}
                            >
                              {task.title}
                            </p>
                            <Badge className={TASK_TYPE_STYLES[task.taskType] || TASK_TYPE_STYLES.STUDY}>
                              {task.taskType}
                            </Badge>
                            <Badge className={PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.MEDIUM}>
                              {task.priority}
                            </Badge>
                          </div>
                          <p className="text-xs text-ink-500 mt-1 leading-relaxed">{task.description}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-medium text-ink-500">
                            <span className="text-brand-700 font-semibold">{task.subjectName}</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {task.durationMinutes} min focus
                            </span>
                            {task.breakMinutes > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <Coffee className="w-3 h-3" />
                                {task.breakMinutes} min break
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Study Plan?"
        message="This will permanently remove the study plan and all of its scheduled tasks."
      />
    </div>
  );
}
