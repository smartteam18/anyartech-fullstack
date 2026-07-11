import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// Pages
import Login from './pages/auth/Login'
import HRISDashboard from './pages/hris/Dashboard'
import EmployeeList from './pages/hris/EmployeeList'  // ← PERBAIKAN: ini harus EmployeeList
import EmployeeForm from './pages/hris/EmployeeForm'
import EmployeeDetail from './pages/hris/EmployeeDetail'
import BranchList from './pages/hris/BranchList'
import PositionList from './pages/hris/PositionList'
import UserList from './pages/hris/UserList'
import PurchasingDashboard from './pages/purchasing/Dashboard'
import VendorList from './pages/purchasing/VendorList'
import VendorForm from './pages/purchasing/VendorForm'
import VendorDetail from './pages/purchasing/VendorDetail'
import ItemList from './pages/purchasing/ItemList'
import ItemForm from './pages/purchasing/ItemForm'
import PurchaseOrderList from './pages/purchasing/PurchaseOrderList'
import PurchaseOrderForm from './pages/purchasing/PurchaseOrderForm'
import PurchaseOrderDetail from './pages/purchasing/PurchaseOrderDetail'
import Layout from './layouts/Layout'

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              {/* HRIS Module */}
              <Route index element={<Navigate to="/hris/dashboard" replace />} />
              <Route path="hris/dashboard" element={<HRISDashboard />} />
              <Route path="hris/employees" element={<EmployeeList />} />
              <Route path="hris/employees/create" element={<EmployeeForm />} />
              <Route path="hris/employees/:id" element={<EmployeeDetail />} />
              <Route path="hris/employees/:id/edit" element={<EmployeeForm />} />
              <Route path="hris/branches" element={<BranchList />} />
              <Route path="hris/positions" element={<PositionList />} />
              <Route path="hris/users" element={<UserList />} />
              
              {/* Purchasing Module */}
              <Route path="purchasing/dashboard" element={<PurchasingDashboard />} />
              <Route path="purchasing/vendors" element={<VendorList />} />
              <Route path="purchasing/vendors/create" element={<VendorForm />} />
              <Route path="purchasing/vendors/:id" element={<VendorDetail />} />
              <Route path="purchasing/vendors/:id/edit" element={<VendorForm />} />
              <Route path="purchasing/items" element={<ItemList />} />
              <Route path="purchasing/items/create" element={<ItemForm />} />
              <Route path="purchasing/items/:id/edit" element={<ItemForm />} />
              <Route path="purchasing/purchase-orders" element={<PurchaseOrderList />} />
              <Route path="purchasing/purchase-orders/create" element={<PurchaseOrderForm />} />
              <Route path="purchasing/purchase-orders/:id" element={<PurchaseOrderDetail />} />
            </Route>
          </Routes>
          <Toaster position="top-right" />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App