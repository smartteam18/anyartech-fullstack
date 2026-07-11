import axios from 'axios'

const purchasingApi = axios.create({
  baseURL: 'http://localhost:8003/api',  // <-- LANGSUNG KE PORT 8003
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Flag untuk prevent multiple refresh token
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
purchasingApi.interceptors.request.use(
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
purchasingApi.interceptors.response.use(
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
          return purchasingApi(originalRequest)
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
      return purchasingApi(originalRequest)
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

export const purchasingService = {
  // Vendors
  getVendors: (params) => purchasingApi.get('/vendors', { params }),
  getVendor: (id) => purchasingApi.get(`/vendors/${id}`),
  createVendor: (data) => purchasingApi.post('/vendors', data),
  updateVendor: (id, data) => purchasingApi.put(`/vendors/${id}`, data),
  deleteVendor: (id) => purchasingApi.delete(`/vendors/${id}`),
  getVendorHistory: (id) => purchasingApi.get(`/vendors/${id}/purchase-history`),

  // Items
  getItems: (params) => purchasingApi.get('/items', { params }),
  getItem: (id) => purchasingApi.get(`/items/${id}`),
  createItem: (data) => purchasingApi.post('/items', data),
  updateItem: (id, data) => purchasingApi.put(`/items/${id}`, data),
  deleteItem: (id) => purchasingApi.delete(`/items/${id}`),

  // Purchase Orders
  getPurchaseOrders: (params) => purchasingApi.get('/purchase-orders', { params }),
  getPurchaseOrder: (id) => purchasingApi.get(`/purchase-orders/${id}`),
  createPurchaseOrder: (data) => purchasingApi.post('/purchase-orders', data),
  updatePurchaseOrderItems: (id, data) => purchasingApi.put(`/purchase-orders/${id}/items`, data),
  submitPurchaseOrder: (id) => purchasingApi.patch(`/purchase-orders/${id}/submit`),
  approvePurchaseOrder: (id) => purchasingApi.patch(`/purchase-orders/${id}/approve`),
  rejectPurchaseOrder: (id, data) => purchasingApi.patch(`/purchase-orders/${id}/reject`, data),
  receivePurchaseOrder: (id) => purchasingApi.patch(`/purchase-orders/${id}/receive`),
  cancelPurchaseOrder: (id) => purchasingApi.patch(`/purchase-orders/${id}/cancel`),
  getPurchaseOrdersDashboard: () => purchasingApi.get('/purchase-orders/dashboard'),

  // Get branches from Employee Service (via Purchasing Service proxy)
  getBranches: () => purchasingApi.get('/branches'),
}