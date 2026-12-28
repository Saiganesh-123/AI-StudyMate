import React, { useEffect, useState } from 'react';
import {
  Plus,
  BookOpen,
  Edit3,
  Trash2,
  CheckCircle2,
  Circle,
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { subjectApi } from '../api/services';
import { getApiErrorMessage } from '../api/axiosClient';
import {
  PageHeader,
  Card,
  Button,
  Badge,
  ProgressBar,
  Input,
  Select,
  Textarea,
  EmptyState,
  Skeleton,
} from '../components/common/UI';
import { Modal, ConfirmDialog } from '../components/common/Modal';
import { DIFFICULTY_STYLES, SUBJECT_COLORS, formatShortDate } from '../utils/formatters';

const emptySubject = {
  name: '',
  code: '',
  description: '',
  color: '#4F46E5',
  targetDate: '',
  targetHours: 20,
};

const emptyTopic = {
  title: '',
  notes: '',
  difficulty: 'MEDIUM',
  estimatedHours: 2,
  dueDate: '',
};

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});

  // Subject Modal
  const [subjectModal, setSubjectModal] = useState({ open: false, editing: null });
  const [subjectForm, setSubjectForm] = useState(emptySubject);
  const [savingSubject, setSavingSubject] = useState(false);

  // Topic Modal
  const [topicModal, setTopicModal] = useState({ open: false, subjectId: null, editing: null });
  const [topicForm, setTopicForm] = useState(emptyTopic);
  const [savingTopic, setSavingTopic] = useState(false);

  // Delete Confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSubjects = async () => {
    try {
      const data = await subjectApi.list();
      setSubjects(data);
      if (data.length > 0 && Object.keys(expanded).length === 0) {
        setExpanded({ [data[0].id]: true });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load subjects.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreateSubject = () => {
    setSubjectForm(emptySubject);
    setSubjectModal({ open: true, editing: null });
  };

  const openEditSubject = (subject) => {
    setSubjectForm({
      name: subject.name,
      code: subject.code || '',
      description: subject.description || '',
      color: subject.color || '#4F46E5',
      targetDate: subject.targetDate || '',
      targetHours: subject.targetHours ?? 20,
    });
    setSubjectModal({ open: true, editing: subject });
  };

  const handleSaveSubject = async (e) => {
    e.preventDefault();
    setSavingSubject(true);
    const payload = {
      ...subjectForm,
      targetDate: subjectForm.targetDate || null,
      targetHours: Number(subjectForm.targetHours) || 20,
    };
    try {
      if (subjectModal.editing) {
        await subjectApi.update(subjectModal.editing.id, payload);
        toast.success('Subject updated.');
      } else {
        const created = await subjectApi.create(payload);
        setExpanded((prev) => ({ ...prev, [created.id]: true }));
        toast.success('Subject added!');
      }
      setSubjectModal({ open: false, editing: null });
      await loadSubjects();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save subject.'));
    } finally {
      setSavingSubject(false);
    }
  };

  const openAddTopic = (subjectId) => {
    setTopicForm(emptyTopic);
    setTopicModal({ open: true, subjectId, editing: null });
  };

  const openEditTopic = (subjectId, topic) => {
    setTopicForm({
      title: topic.title,
      notes: topic.notes || '',
      difficulty: topic.difficulty || 'MEDIUM',
      estimatedHours: topic.estimatedHours ?? 2,
      dueDate: topic.dueDate || '',
    });
    setTopicModal({ open: true, subjectId, editing: topic });
  };

  const handleSaveTopic = async (e) => {
    e.preventDefault();
    setSavingTopic(true);
    const payload = {
      ...topicForm,
      estimatedHours: Number(topicForm.estimatedHours) || 2,
      dueDate: topicForm.dueDate || null,
    };
    try {
      if (topicModal.editing) {
        await subjectApi.updateTopic(topicModal.editing.id, payload);
        toast.success('Topic updated.');
      } else {
        await subjectApi.createTopic(topicModal.subjectId, payload);
        setExpanded((prev) => ({ ...prev, [topicModal.subjectId]: true }));
        toast.success('Topic added!');
      }
      setTopicModal({ open: false, subjectId: null, editing: null });
      await loadSubjects();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save topic.'));
    } finally {
      setSavingTopic(false);
    }
  };

  const handleToggleTopic = async (topic) => {
    try {
      await subjectApi.toggleTopic(topic.id, !topic.completed);
      toast.success(!topic.completed ? 'Topic marked complete!' : 'Topic reopened.');
      await loadSubjects();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update topic status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'subject') {
        await subjectApi.remove(deleteTarget.item.id);
        toast.success('Subject deleted.');
      } else {
        await subjectApi.removeTopic(deleteTarget.item.id);
        toast.success('Topic deleted.');
      }
      setDeleteTarget(null);
      await loadSubjects();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Delete failed.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="My Subjects"
        subtitle="Organize your courses, break down syllabus topics, and monitor completion progress."
        action={
          <Button onClick={openCreateSubject}>
            <Plus className="w-4 h-4" />
            New Subject
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : subjects.length === 0 ? (
        <Card className="p-10">
          <EmptyState
            icon={BookOpen}
            title="Your subject list is empty"
            description="Add your enrolled courses to organize topics, assign difficulties, and track study hours."
            action={
              <Button onClick={openCreateSubject}>
                <Plus className="w-4 h-4" />
                Add First Subject
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {subjects.map((subject) => {
            const isOpen = Boolean(expanded[subject.id]);
            return (
              <Card key={subject.id} className="overflow-hidden">
                {/* Header */}
                <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center gap-4">
                  <div
                    className="w-1.5 self-stretch rounded-full hidden md:block"
                    style={{ backgroundColor: subject.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-ink-900">{subject.name}</h2>
                      {subject.code && (
                        <Badge className="bg-slate-100 text-slate-700 border-slate-200">{subject.code}</Badge>
                      )}
                      {subject.targetDate && (
                        <span className="inline-flex items-center gap-1 text-xs text-ink-500">
                          <Calendar className="w-3.5 h-3.5" />
                          Target {formatShortDate(subject.targetDate)}
                        </span>
                      )}
                    </div>
                    {subject.description && (
                      <p className="text-sm text-ink-500 mt-1 line-clamp-2">{subject.description}</p>
                    )}

                    <div className="mt-4 max-w-md space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-ink-600 tabular-nums">
                        <span>
                          {subject.completedTopics}/{subject.totalTopics} topics complete
                        </span>
                        <span>
                          {subject.progressPercent}% · {subject.loggedHours}h / {subject.targetHours}h
                        </span>
                      </div>
                      <ProgressBar value={subject.progressPercent} color={subject.color} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button variant="soft" size="sm" onClick={() => openAddTopic(subject.id)}>
                      <Plus className="w-3.5 h-3.5" />
                      Add Topic
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openEditSubject(subject)} aria-label="Edit subject">
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget({ type: 'subject', item: subject })}
                      className="hover:text-rose-600 hover:bg-rose-50"
                      aria-label="Delete subject"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <button
                      onClick={() => setExpanded((p) => ({ ...p, [subject.id]: !p[subject.id] }))}
                      className="p-2 rounded-lg text-ink-500 hover:bg-slate-100 transition-colors"
                      aria-label="Toggle topics"
                    >
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Topics */}
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-5 sm:px-6 py-4">
                    {subject.topics.length === 0 ? (
                      <p className="text-sm text-ink-500 py-3 text-center">
                        No topics added yet. Click <span className="font-semibold text-brand-600">Add Topic</span> to
                        build your syllabus checklist.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {subject.topics.map((topic) => (
                          <div
                            key={topic.id}
                            className="flex items-start sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition-colors"
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <button
                                onClick={() => handleToggleTopic(topic)}
                                className="mt-0.5 text-brand-600 hover:scale-110 transition-transform shrink-0"
                                aria-label={topic.completed ? 'Mark incomplete' : 'Mark complete'}
                              >
                                {topic.completed ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-300 hover:text-brand-500" />
                                )}
                              </button>
                              <div className="min-w-0">
                                <p
                                  className={`text-sm font-semibold ${
                                    topic.completed ? 'line-through text-ink-400' : 'text-ink-900'
                                  }`}
                                >
                                  {topic.title}
                                </p>
                                {topic.notes && (
                                  <p className="text-xs text-ink-500 mt-0.5 line-clamp-1">{topic.notes}</p>
                                )}
                                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                  <Badge className={DIFFICULTY_STYLES[topic.difficulty]}>
                                    {topic.difficulty}
                                  </Badge>
                                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-500">
                                    <Clock className="w-3 h-3" />
                                    {topic.estimatedHours}h est.
                                  </span>
                                  {topic.dueDate && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-500">
                                      <Calendar className="w-3 h-3" />
                                      Due {formatShortDate(topic.dueDate)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => openEditTopic(subject.id, topic)}
                                className="p-1.5 rounded-lg text-ink-400 hover:text-ink-900 hover:bg-slate-100"
                                aria-label="Edit topic"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setDeleteTarget({ type: 'topic', item: topic })}
                                className="p-1.5 rounded-lg text-ink-400 hover:text-rose-600 hover:bg-rose-50"
                                aria-label="Delete topic"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Subject Modal */}
      <Modal
        open={subjectModal.open}
        onClose={() => setSubjectModal({ open: false, editing: null })}
        title={subjectModal.editing ? 'Edit Subject' : 'Add New Subject'}
        subtitle="Track syllabus progress and target hours for this course."
      >
        <form onSubmit={handleSaveSubject} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Subject Name"
                required
                placeholder="e.g. Operating Systems"
                value={subjectForm.name}
                onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
              />
            </div>
            <Input
              label="Code"
              placeholder="CS301"
              value={subjectForm.code}
              onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
            />
          </div>
          <Textarea
            label="Description"
            rows={2}
            placeholder="Brief syllabus overview or focus goals…"
            value={subjectForm.description}
            onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Target Hours"
              type="number"
              min="1"
              max="500"
              step="0.5"
              value={subjectForm.targetHours}
              onChange={(e) => setSubjectForm({ ...subjectForm, targetHours: e.target.value })}
            />
            <Input
              label="Target Exam Date"
              type="date"
              value={subjectForm.targetDate}
              onChange={(e) => setSubjectForm({ ...subjectForm, targetDate: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-ink-700 uppercase tracking-wider">Accent Color</label>
            <div className="flex flex-wrap gap-2.5">
              {SUBJECT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setSubjectForm({ ...subjectForm, color: hex })}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    subjectForm.color === hex ? 'ring-2 ring-offset-2 ring-slate-900 scale-110' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Select color ${hex}`}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setSubjectModal({ open: false, editing: null })}>
              Cancel
            </Button>
            <Button type="submit" loading={savingSubject}>
              {subjectModal.editing ? 'Save Changes' : 'Create Subject'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Topic Modal */}
      <Modal
        open={topicModal.open}
        onClose={() => setTopicModal({ open: false, subjectId: null, editing: null })}
        title={topicModal.editing ? 'Edit Topic' : 'Add Topic'}
        subtitle="Break down the subject into manageable, trackable units."
      >
        <form onSubmit={handleSaveTopic} className="space-y-4">
          <Input
            label="Topic Title"
            required
            placeholder="e.g. Deadlock Prevention & Banker's Algorithm"
            value={topicForm.title}
            onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
          />
          <Textarea
            label="Notes"
            rows={2}
            placeholder="Key subtopics, chapters, or references…"
            value={topicForm.notes}
            onChange={(e) => setTopicForm({ ...topicForm, notes: e.target.value })}
          />
          <div className="grid sm:grid-cols-3 gap-4">
            <Select
              label="Difficulty"
              value={topicForm.difficulty}
              onChange={(e) => setTopicForm({ ...topicForm, difficulty: e.target.value })}
            >
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </Select>
            <Input
              label="Est. Hours"
              type="number"
              min="0.5"
              max="100"
              step="0.5"
              value={topicForm.estimatedHours}
              onChange={(e) => setTopicForm({ ...topicForm, estimatedHours: e.target.value })}
            />
            <Input
              label="Due Date"
              type="date"
              value={topicForm.dueDate}
              onChange={(e) => setTopicForm({ ...topicForm, dueDate: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setTopicModal({ open: false, subjectId: null, editing: null })}>
              Cancel
            </Button>
            <Button type="submit" loading={savingTopic}>
              {topicModal.editing ? 'Save Topic' : 'Add Topic'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title={deleteTarget?.type === 'subject' ? 'Delete Subject?' : 'Delete Topic?'}
        message={
          deleteTarget?.type === 'subject'
            ? `This will permanently delete "${deleteTarget.item.name}" and all of its topics.`
            : `Are you sure you want to delete "${deleteTarget?.item?.title}"?`
        }
      />
    </div>
  );
}
