import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  ListTodo,
  Flame,
  Calendar,
  ArrowRight,
  Sparkles,
  Plus,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import toast from 'react-hot-toast';
import { dashboardApi } from '../api/services';
import { getApiErrorMessage } from '../api/axiosClient';
import { Card, Badge, ProgressBar, EmptyState, Skeleton } from '../components/common/UI';
import { formatShortDate, formatRelativeTime, PRIORITY_STYLES } from '../utils/formatters';

function StatCard({ icon: Icon, label, value, sub, iconBg }) {
  return (
    <Card className="p-5 flex items-start justify-between gap-3" hover>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</p>
        <p className="text-3xl font-display font-bold text-ink-900 mt-1.5 tabular-nums">{value}</p>
        {sub && <p className="text-xs text-ink-500 mt-1">{sub}</p>}
      </div>
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${iconBg}`}>
        <Icon className="w-5 h-5" />
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    dashboardApi
      .getSummary()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) toast.error(getApiErrorMessage(err, 'Failed to load dashboard metrics.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 rounded-2xl" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8">
        <EmptyState
          icon={Activity}
          title="Could not load dashboard"
          description="Make sure the backend API is running and try refreshing the page."
        />
      </Card>
    );
  }

  const firstName = data.studentName?.split(' ')[0] || 'Student';
  const completionPct =
    data.totalTopics > 0 ? Math.round((data.completedTopics / data.totalTopics) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden">
        <div className="absolute inset-0 hero-dot-grid opacity-15 pointer-events-none" />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-brand-200 mb-3">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            {data.currentStreakDays > 0
              ? `${data.currentStreakDays}-day study streak`
              : 'Start your study streak today'}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 max-w-xl">
            {data.totalSubjects === 0
              ? 'Add your first subject to start tracking topics, generating study plans, and building momentum.'
              : `You have completed ${data.completedTopics} of ${data.totalTopics} topics (${completionPct}%) with ${data.pendingTasks} pending item${data.pendingTasks === 1 ? '' : 's'}.`}
          </p>
        </div>

        <div className="relative flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/subjects"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Subject
          </Link>
          <Link
            to="/planner"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-brand-600/30"
          >
            <Sparkles className="w-4 h-4" />
            AI Study Plan
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={BookOpen}
          label="Total Subjects"
          value={data.totalSubjects}
          sub={`${data.totalTopics} total syllabus topics`}
          iconBg="bg-brand-50 text-brand-600 border-brand-100"
        />
        <StatCard
          icon={Clock}
          label="Study Hours"
          value={`${data.totalStudyHours}h`}
          sub="Logged across all sessions"
          iconBg="bg-sky-50 text-sky-600 border-sky-100"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed Topics"
          value={data.completedTopics}
          sub={`${completionPct}% syllabus mastery`}
          iconBg="bg-emerald-50 text-emerald-600 border-emerald-100"
        />
        <StatCard
          icon={ListTodo}
          label="Pending Tasks"
          value={data.pendingTasks}
          sub={data.averageQuizScore > 0 ? `Avg quiz: ${data.averageQuizScore}%` : 'Topics & plan tasks'}
          iconBg="bg-amber-50 text-amber-600 border-amber-100"
        />
      </div>

      {/* Chart + Deadlines */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-ink-900">Weekly Productivity</h2>
              <p className="text-xs text-ink-500 mt-0.5">Hours studied over the last 7 days</p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Full Analytics
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.weeklyProductivity} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashHoursGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 10px 25px -8px rgba(15,23,42,0.18)',
                    fontSize: 12,
                  }}
                  formatter={(v) => [`${v} hrs`, 'Study Time']}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  fill="url(#dashHoursGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink-900">Upcoming Deadlines</h2>
            <Calendar className="w-4 h-4 text-ink-400" />
          </div>
          {data.upcomingDeadlines.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                icon={Calendar}
                title="No upcoming deadlines"
                description="Add due dates to topics or generate a study plan to see upcoming milestones."
              />
            </div>
          ) : (
            <div className="space-y-2.5 flex-1">
              {data.upcomingDeadlines.map((d) => (
                <div
                  key={`${d.type}-${d.id}`}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-ink-900 truncate">{d.title}</p>
                    <Badge className={PRIORITY_STYLES[d.priority] || PRIORITY_STYLES.MEDIUM}>
                      {d.priority}
                    </Badge>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-ink-500">
                    <span className="truncate">{d.subjectName}</span>
                    <span className="font-medium text-ink-700 shrink-0">{formatShortDate(d.dueDate)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Subject Progress + Recent Activities */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink-900">Subject Progress</h2>
            <Link to="/subjects" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Manage
            </Link>
          </div>
          {data.subjectProgress.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No subjects yet"
              description="Add your subjects to monitor topic completion across your semester."
              action={
                <Link
                  to="/subjects"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
                >
                  <Plus className="w-4 h-4" />
                  Create Subject
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {data.subjectProgress.map((s) => (
                <div key={s.subjectId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: s.color || '#4F46E5' }}
                      />
                      <span className="font-semibold text-ink-900 truncate">{s.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-ink-500 tabular-nums shrink-0">
                      {s.completedTopics}/{s.totalTopics} · {s.progressPercent}%
                    </span>
                  </div>
                  <ProgressBar value={s.progressPercent} color={s.color || '#4F46E5'} />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink-900">Recent Activity</h2>
            <Activity className="w-4 h-4 text-ink-400" />
          </div>
          {data.recentActivities.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No activity logged yet"
              description="Complete a topic, finish a quiz, or log a study session to build your timeline."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentActivities.slice(0, 6).map((act) => (
                <div key={act.id} className="py-3 flex items-start justify-between gap-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink-900 truncate">{act.description}</p>
                    <p className="text-xs text-ink-500 mt-0.5">
                      {act.subjectName ? `${act.subjectName} · ` : ''}
                      {act.studyMinutes > 0 ? `${act.studyMinutes} min` : act.activityType.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-ink-400 shrink-0">
                    {formatRelativeTime(act.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
