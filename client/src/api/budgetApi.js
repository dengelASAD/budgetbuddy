import api from './axios';

// Categories
export const fetchCategories = (params) => api.get('/categories', { params }).then((r) => r.data);
export const createCategory = (payload) => api.post('/categories', payload).then((r) => r.data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`).then((r) => r.data);

// Transactions
export const fetchTransactions = (params) => api.get('/transactions', { params }).then((r) => r.data);
export const fetchTransactionSummary = (params) =>
  api.get('/transactions/summary', { params }).then((r) => r.data);
export const createTransaction = (payload) => api.post('/transactions', payload).then((r) => r.data);
export const updateTransaction = (id, payload) =>
  api.put(`/transactions/${id}`, payload).then((r) => r.data);
export const deleteTransaction = (id) => api.delete(`/transactions/${id}`).then((r) => r.data);

// Budgets
export const fetchBudgets = (params) => api.get('/budgets', { params }).then((r) => r.data);
export const upsertBudget = (payload) => api.post('/budgets', payload).then((r) => r.data);
export const updateBudget = (id, payload) => api.put(`/budgets/${id}`, payload).then((r) => r.data);
export const deleteBudget = (id) => api.delete(`/budgets/${id}`).then((r) => r.data);

// Reports
export const fetchReportSummary = (params) =>
  api.get('/reports/summary', { params }).then((r) => r.data);
