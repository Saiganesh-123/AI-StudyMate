import axiosClient from './axiosClient';

export const authApi = {
  register: (payload) => axiosClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => axiosClient.post('/auth/login', payload).then((r) => r.data),
  logout: () => axiosClient.post('/auth/logout').then((r) => r.data),
};

export const userApi = {
  getProfile: () => axiosClient.get('/users/me').then((r) => r.data),
  updateProfile: (payload) => axiosClient.put('/users/me', payload).then((r) => r.data),
  updatePreferences: (payload) => axiosClient.put('/users/me/preferences', payload).then((r) => r.data),
  changePassword: (payload) => axiosClient.put('/users/me/password', payload).then((r) => r.data),
  deleteAccount: () => axiosClient.delete('/users/me').then((r) => r.data),
};

export const aiApi = {
  getStatus: () => axiosClient.get('/ai/status').then((r) => r.data),
};

export const dashboardApi = {
  getSummary: () => axiosClient.get('/dashboard/summary').then((r) => r.data),
};

export const subjectApi = {
  list: () => axiosClient.get('/subjects').then((r) => r.data),
  get: (id) => axiosClient.get(`/subjects/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/subjects', payload).then((r) => r.data),
  update: (id, payload) => axiosClient.put(`/subjects/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/subjects/${id}`).then((r) => r.data),
  createTopic: (subjectId, payload) => axiosClient.post(`/subjects/${subjectId}/topics`, payload).then((r) => r.data),
  updateTopic: (topicId, payload) => axiosClient.put(`/topics/${topicId}`, payload).then((r) => r.data),
  toggleTopic: (topicId, completed) => axiosClient.patch(`/topics/${topicId}/complete`, { completed }).then((r) => r.data),
  removeTopic: (topicId) => axiosClient.delete(`/topics/${topicId}`).then((r) => r.data),
};

export const studyPlanApi = {
  list: () => axiosClient.get('/study-plans').then((r) => r.data),
  get: (id) => axiosClient.get(`/study-plans/${id}`).then((r) => r.data),
  generate: (payload) => axiosClient.post('/study-plans/generate', payload).then((r) => r.data),
  updateStatus: (id, status) => axiosClient.patch(`/study-plans/${id}/status`, { status }).then((r) => r.data),
  toggleTask: (taskId, completed) => axiosClient.patch(`/study-plans/tasks/${taskId}`, { completed }).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/study-plans/${id}`).then((r) => r.data),
};

export const chatApi = {
  sendMessage: (payload) => axiosClient.post('/chat/message', payload).then((r) => r.data),
  listSessions: () => axiosClient.get('/chat/sessions').then((r) => r.data),
  getSession: (sessionId) => axiosClient.get(`/chat/sessions/${sessionId}`).then((r) => r.data),
  deleteSession: (sessionId) => axiosClient.delete(`/chat/sessions/${sessionId}`).then((r) => r.data),
};

export const quizApi = {
  generate: (payload) => axiosClient.post('/quizzes/generate', payload).then((r) => r.data),
  list: () => axiosClient.get('/quizzes').then((r) => r.data),
  get: (id) => axiosClient.get(`/quizzes/${id}`).then((r) => r.data),
  submit: (id, payload) => axiosClient.post(`/quizzes/${id}/submit`, payload).then((r) => r.data),
  history: () => axiosClient.get('/quizzes/attempts').then((r) => r.data),
  remove: (id) => axiosClient.delete(`/quizzes/${id}`).then((r) => r.data),
};

export const analyticsApi = {
  getOverview: (days = 14) => axiosClient.get(`/analytics/overview?days=${days}`).then((r) => r.data),
  logSession: (payload) => axiosClient.post('/analytics/sessions', payload).then((r) => r.data),
  getRecommendations: () => axiosClient.post('/analytics/recommendations').then((r) => r.data),
};
