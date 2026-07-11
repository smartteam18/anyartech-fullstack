// frontend/src/services/employeeService.js
import axios from 'axios'

const employeeApi = axios.create({
  baseURL: 'http://localhost:8002/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Flag untuk mencegah multiple refresh token
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

// Request interceptor - tambahkan token
employeeApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - AUTO REFRESH TOKEN
employeeApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      })
        .then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return employeeApi(originalRequest)
        })
        .catch(err => Promise.reject(err))
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const refreshToken = localStorage.getItem('refresh_token')
      if (!refreshToken) {
        throw new Error('No refresh token')
      }

      const response = await axios.post(
        'http://localhost:8001/api/auth/refresh',
        { refresh_token: refreshToken }
      )

      const { access_token } = response.data.data
      localStorage.setItem('access_token', access_token)

      processQueue(null, access_token)

      originalRequest.headers.Authorization = `Bearer ${access_token}`
      return employeeApi(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      window.location.href = '/login'
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)

export const employeeService = {
  // Branches
  getBranches: (params) => employeeApi.get('/branches', { params }),
  getActiveBranches: () => employeeApi.get('/branches/active'),
  createBranch: (data) => employeeApi.post('/branches', data),
  updateBranch: (id, data) => employeeApi.put(`/branches/${id}`, data),
  deleteBranch: (id) => employeeApi.delete(`/branches/${id}`),

  // Positions
  getPositions: (params) => employeeApi.get('/positions', { params }),
  createPosition: (data) => employeeApi.post('/positions', data),
  updatePosition: (id, data) => employeeApi.put(`/positions/${id}`, data),
  deletePosition: (id) => employeeApi.delete(`/positions/${id}`),

  // Employees
  getEmployees: (params) => employeeApi.get('/employees', { params }),
  getEmployee: (id) => employeeApi.get(`/employees/${id}`),
  createEmployee: (data) => employeeApi.post('/employees', data),
  updateEmployee: (id, data) => employeeApi.put(`/employees/${id}`, data),
  deleteEmployee: (id) => employeeApi.delete(`/employees/${id}`),
  getOrgTree: (id) => employeeApi.get(`/employees/${id}/org-tree`),
  getContractExpiring: () => {
    return Promise.resolve({ data: { data: [] } })
  },
}