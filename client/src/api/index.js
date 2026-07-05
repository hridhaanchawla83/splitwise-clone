import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Attach Authorization Token to requests if available
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Authentication endpoints
export const loginAPI = (data) => API.post('/auth/login', data);
export const registerAPI = (data) => API.post('/auth/register', data);
export const getMeAPI = () => API.get('/auth/me');

// Dashboard endpoints
export const getDashboardAPI = () => API.get('/dashboard');

// Users endpoints
export const searchUsersAPI = (query) => API.get(`/users/search?q=${query}`);

// Groups endpoints
export const getGroupsAPI = () => API.get('/groups');
export const createGroupAPI = (data) => API.post('/groups', data);
export const getGroupAPI = (id) => API.get(`/groups/${id}`);
export const deleteGroupAPI = (id) => API.delete(`/groups/${id}`);
export const addMemberAPI = (groupId, userId) => API.post(`/groups/${groupId}/members`, { userId });
export const removeMemberAPI = (groupId, userId) => API.delete(`/groups/${groupId}/members/${userId}`);

// Expenses endpoints
export const getExpensesAPI = (groupId) => API.get(`/groups/${groupId}/expenses`);
export const createExpenseAPI = (groupId, data) => API.post(`/groups/${groupId}/expenses`, data);
export const updateExpenseAPI = (expenseId, data) => API.put(`/expenses/${expenseId}`, data);
export const deleteExpenseAPI = (expenseId) => API.delete(`/expenses/${expenseId}`);

// Balances & Settlements endpoints
export const getBalancesAPI = (groupId) => API.get(`/groups/${groupId}/balances`);
export const settleUpAPI = (groupId, data) => API.post(`/groups/${groupId}/settle`, data);
export const getActivityAPI = (groupId) => API.get(`/groups/${groupId}/activity`);

export default API;
