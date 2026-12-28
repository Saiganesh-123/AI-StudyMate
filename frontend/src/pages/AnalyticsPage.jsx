import React, { useEffect, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  Trophy,
  Flame,
  Plus,
  Sparkles,
  BarChart3,
  Target,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';
import { analyticsApi, subjectApi } from '../api/services';
import { getApiErrorMessage } from '../api/axiosClient';
import {
  PageHeader,
  Card,
  Button,
  Input,
  Select,
  ProgressBar,
  EmptyState,
  Skeleton,
} from '../components/common/UI';
import { Modal } from '../components/common/Modal';
import { AiBanner } from '../components/common/AiBanner';

export default function AnalyticsPage() {
  const [days, setDays] = useState(14);
  const [data, setData] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logForm, setLogForm] = useState({
    subjectId: '',
    studyMinutes: 60,
    activityDate: new Date().toISOString().split('T')[0],
    description: '',
  });
  const [savingLog, setSavingLog] = useState(false);

  const [recs, setRecs] = useState(null);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const loadData = async (windowDays = days) => {
    setLoading(true);
    try {
      const [overview, subList] = await Promise.all([
        analyticsApi.getOverview(windowDays),
        subjectApi.list(),
      ]);
      setData(overview);
      setSubjects(subList);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not load analytics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(days);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  const handleLogSession = async (e) => {
    e.preventDefault();
    setSavingLog(true);
    try {
      await analyticsApi.logSession({
        subjectId: logForm.subjectId ? Number(logForm.subjectId) : null,
        studyMinutes: Number(logForm.studyMinutes),
        activityDate: logForm.activityDate,
        description: logForm.description || null,
      });
      toast.success('Study session logged!');
      setLogModalOpen(false);
      setLogForm({
        subjectId: '',
        studyMinutes: 60,
        activityDate: new Date().toISOString().split('T')[0],
        description: '',
      });
      await loadData(days);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not log session.'));
    } finally {
      setSavingLog(false);
    }
  };

  const handleGenerateRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const res = await analyticsApi.getRecommendations();
      setRecs(res);
      toast.success('AI recommendations generated!');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'AI recommendations unavailable.'));
    } finally {
      setLoadingRecs(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learning Analytics"
        subtitle="Track learning hours, quiz performance, streaks, and subject mastery from real database logs."
        action={
          <>
            <Select
              aria-label="Date range"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-36 py-2"
            >
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
            </Select>
            <Button onClick={() => setLogModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Log Session
            </Button>
          </>
        }
      />

      {loading || !data ? (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Learning Hours</p>
                <Clock className="w-4 h-4 text-brand-600" />
              </div>
              <p className="text-3xl font-display font-bold text-ink-900 mt-2 tabular-nums">
                {data.totalLearningHours}h
              </p>
              <p className="text-xs text-ink-500 mt-1">All-time logged study</p>
            </Card>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Topics Completed</p>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-display font-bold text-ink-900 mt-2 tabular-nums">
                {data.completedTopics}/{data.totalTopics}
              </p>
              <p className="text-xs text-ink-500 mt-1">
                {data.totalTopics > 0 ? `${Math.round((data.completedTopics / data.totalTopics) * 100)}%` : '0%'}{' '}
                syllabus complete
              </p>
            </Card>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Avg Quiz Score</p>
                <Trophy className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-3xl font-display font-bold text-ink-900 mt-2 tabular-nums">
                {data.averageQuizScore}%
              </p>
              <p className="text-xs text-ink-500 mt-1">{data.totalQuizzesTaken} quizzes attempted</p>
            </Card>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Consistency</p>
                <Flame className="w-4 h-4 text-rose-500" />
              </div>
              <p className="text-3xl font-display font-bold text-ink-900 mt-2 tabular-nums">
                {data.consistencyPercent}%
              </p>
              <p className="text-xs text-ink-500 mt-1">
                Streak: {data.currentStreakDays}d (Best {data.longestStreakDays}d)
              </p>
            </Card>
          </div>

          {/* Study Activity & Quiz Trend Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-base font-bold text-ink-900">Daily Study Activity</h2>
              <p className="text-xs text-ink-500 mt-0.5 mb-5">Hours logged over the selected {days}-day window</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.dailyActivity} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }}
                      formatter={(v) => [`${v} hrs`, 'Studied']}
                    />
                    <Bar dataKey="hours" fill="#4F46E5" radius={[8, 8, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-base font-bold text-ink-900">Quiz Performance Trend</h2>
              <p className="text-xs text-ink-500 mt-0.5 mb-5">Score progression across recent attempts</p>
              {data.quizTrend.length === 0 ? (
                <EmptyState
                  icon={Trophy}
                  title="No quiz data yet"
                  description="Complete a quiz in the Quiz Generator to visualize your score trajectory."
                />
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.quizTrend} margin={{ top: 5, right: 16, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }}
                        formatter={(v, _n, item) => [`${v}%`, item.payload.topicName]}
                      />
                      <Line
                        type="monotone"
                        dataKey="percentage"
                        stroke="#059669"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#059669' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>

          {/* Subject Breakdown */}
          <div className="grid lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7 p-6">
              <h2 className="text-base font-bold text-ink-900 mb-1">Subject-wise Progress</h2>
              <p className="text-xs text-ink-500 mb-5">Completion percentage and logged hours per subject</p>
              {data.subjectPerformance.length === 0 ? (
                <EmptyState
                  icon={BarChart3}
                  title="No subjects tracked"
                  description="Add subjects and topics to compare progress across your courses."
                />
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.subjectPerformance}
                      layout="vertical"
                      margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                      <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: '#334155' }} />
                      <Tooltip
                        contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }}
                        formatter={(v) => [`${v}%`, 'Completion']}
                      />
                      <Bar dataKey="progressPercent" radius={[0, 8, 8, 0]} maxBarSize={26}>
                        {data.subjectPerformance.map((s) => (
                          <Cell key={s.subjectId} fill={s.color || '#4F46E5'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <Card className="lg:col-span-5 p-6">
              <h2 className="text-base font-bold text-ink-900 mb-4">Hours vs. Goal</h2>
              {data.subjectPerformance.length === 0 ? (
                <p className="text-sm text-ink-500 py-8 text-center">No subjects yet.</p>
              ) : (
                <div className="space-y-4">
                  {data.subjectPerformance.map((s) => {
                    const pct = s.targetHours > 0 ? Math.min(100, (s.loggedHours / s.targetHours) * 100) : 0;
                    return (
                      <div key={s.subjectId} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-ink-900 truncate pr-2">{s.name}</span>
                          <span className="text-ink-500 tabular-nums shrink-0">
                            {s.loggedHours}h / {s.targetHours}h
                          </span>
                        </div>
                        <ProgressBar value={pct} color={s.color || '#4F46E5'} />
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          {/* AI Recommendations */}
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-ink-900 flex items-center gap-2">
                  <Target className="w-4 h-4 text-brand-600" />
                  AI Performance Recommendations
                </h2>
                <p className="text-xs text-ink-500 mt-0.5">
                  Personalized coaching grounded strictly in your tracked learning metrics.
                </p>
              </div>
              <Button variant="soft" onClick={handleGenerateRecommendations} loading={loadingRecs}>
                <Sparkles className="w-4 h-4" />
                Analyze My Progress
              </Button>
            </div>

            <AiBanner feature="AI performance recommendations" />

            {recs ? (
              <div className="space-y-4 pt-2">
                <p className="text-sm text-ink-700 leading-relaxed bg-brand-50/60 border border-brand-100 rounded-xl p-4">
                  {recs.summary}
                </p>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">Strengths</h3>
                    <ul className="space-y-1.5 text-xs text-emerald-900 list-disc pl-4">
                      {recs.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2">Focus Areas</h3>
                    <ul className="space-y-1.5 text-xs text-amber-900 list-disc pl-4">
                      {recs.focusAreas.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-ink-700 mb-2">Action Steps</h3>
                    <ul className="space-y-1.5 text-xs text-ink-800 list-disc pl-4">
                      {recs.actionSteps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-400">
                Click <span className="font-semibold text-ink-600">Analyze My Progress</span> when your backend AI key is
                configured to receive tailored next steps.
              </p>
            )}
          </Card>
        </>
      )}

      {/* Log Study Session Modal */}
      <Modal
        open={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        title="Log Study Session"
        subtitle="Record focused study time to keep your streaks and analytics accurate."
        size="sm"
      >
        <form onSubmit={handleLogSession} className="space-y-4">
          <Select
            label="Subject (Optional)"
            value={logForm.subjectId}
            onChange={(e) => setLogForm({ ...logForm, subjectId: e.target.value })}
          >
            <option value="">General study</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Minutes"
              type="number"
              min="5"
              max="600"
              required
              value={logForm.studyMinutes}
              onChange={(e) => setLogForm({ ...logForm, studyMinutes: e.target.value })}
            />
            <Input
              label="Date"
              type="date"
              required
              value={logForm.activityDate}
              onChange={(e) => setLogForm({ ...logForm, activityDate: e.target.value })}
            />
          </div>
          <Input
            label="Notes (Optional)"
            placeholder="e.g. Practiced graph algorithms"
            value={logForm.description}
            onChange={(e) => setLogForm({ ...logForm, description: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setLogModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingLog}>
              Save Session
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
