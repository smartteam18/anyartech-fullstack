import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authService } from '../../services/authService'
import { employeeService } from '../../services/employeeService'
import toast from 'react-hot-toast'
import { PlusIcon, PencilIcon, TrashIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'

const UserList = () => {
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'karyawan',
    branch_id: '',
    is_active: true,
  })
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    is_active: '',
    page: 1,
  })

  const queryClient = useQueryClient()

  const { data, isLoading, refetch: refetchUsers } = useQuery({
    queryKey: ['users', filters],
    queryFn: () => authService.getUsers(filters),
  })

  const { data: branchesData } = useQuery({
    queryKey: ['branches-user'],
    queryFn: () => employeeService.getBranches({ per_page: 100 }),
  })

  let users = []
  let pagination = {}

  if (data?.data?.data?.data && Array.isArray(data.data.data.data)) {
    users = data.data.data.data
    pagination = data.data.data
  } else if (data?.data?.data && Array.isArray(data.data.data)) {
    users = data.data.data
    pagination = data.data
  } else if (data?.data && Array.isArray(data.data)) {
    users = data.data
  }

  let branches = []
  if (branchesData?.data?.data?.data && Array.isArray(branchesData.data.data.data)) {
    branches = branchesData.data.data.data
  } else if (branchesData?.data?.data && Array.isArray(branchesData.data.data)) {
    branches = branchesData.data.data
  } else if (branchesData?.data && Array.isArray(branchesData.data)) {
    branches = branchesData.data
  }

  const createMutation = useMutation({
    mutationFn: authService.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      toast.success('User berhasil dibuat')
      setShowModal(false)
      resetForm()
      refetchUsers()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat user')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => authService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      toast.success('User berhasil diupdate')
      setShowModal(false)
      resetForm()
      refetchUsers()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate user')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: authService.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      toast.success('User berhasil dihapus')
      refetchUsers()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus user')
    },
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id }) => authService.toggleUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['users'])
      toast.success('Status user berhasil diubah')
      refetchUsers()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal mengubah status user')
    },
  })

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'karyawan',
      branch_id: '',
      is_active: true,
    })
    setEditingUser(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = {
      ...formData,
      branch_id: formData.branch_id || null,
    }
    if (editingUser) {
      updateMutation.mutate({ id: editingUser.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const handleEdit = (user) => {
    setEditingUser(user)
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      branch_id: user.branch_id || '',
      is_active: user.is_active,
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Yakin ingin menghapus user ini?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleToggle = (id) => {
    toggleMutation.mutate({ id })
  }

  const roleColors = {
    superadmin: 'bg-purple-100 text-purple-700',
    admin_hrd: 'bg-blue-100 text-blue-700',
    admin_cabang: 'bg-green-100 text-green-700',
    karyawan: 'bg-gray-100 text-gray-700',
    admin_purchasing: 'bg-orange-100 text-orange-700',
    staff_purchasing: 'bg-yellow-100 text-yellow-700',
  }

  const roleLabels = {
    superadmin: 'Super Admin',
    admin_hrd: 'Admin HRD',
    admin_cabang: 'Admin Cabang',
    karyawan: 'Karyawan',
    admin_purchasing: 'Admin Purchasing',
    staff_purchasing: 'Staff Purchasing',
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {users.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg mb-4">
          <p className="text-blue-700">
            📊 Total data: <strong>{users.length}</strong> user
          </p>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manajemen User</h1>
        <button
          onClick={() => { resetForm(); setShowModal(true) }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-1" />
          Tambah User
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Cari user..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          />
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="">Semua Role</option>
            {Object.entries(roleLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <select
            value={filters.is_active}
            onChange={(e) => setFilters({ ...filters, is_active: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="">Semua Status</option>
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cabang</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{user.name}</td>
                    <td className="px-4 py-3 text-sm">{user.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${roleColors[user.role] || 'bg-gray-100'}`}>
                        {roleLabels[user.role] || user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {branches.find(b => b.id === user.branch_id)?.name || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {user.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleToggle(user.id)}
                          className={user.is_active ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'}
                          title={user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        >
                          {user.is_active ? <XCircleIcon className="w-4 h-4" /> : <CheckCircleIcon className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleEdit(user)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    Tidak ada data user
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {pagination && pagination.last_page > 1 && (
          <div className="px-4 py-3 border-t flex justify-between items-center">
            <span className="text-sm text-gray-500">
              Menampilkan {pagination.from || 0} - {pagination.to || 0} dari {pagination.total || 0}
            </span>
            <div className="flex space-x-1">
              <button
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                disabled={filters.page === 1}
                className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              {Array.from({ length: pagination.last_page }, (_, i) => i + 1)
                .filter(p => Math.abs(p - filters.page) <= 2 || p === 1 || p === pagination.last_page)
                .map((p, idx, arr) => {
                  if (idx > 0 && arr[idx - 1] !== p - 1) {
                    return <span key={`ellipsis-${p}`} className="px-3 py-1">...</span>
                  }
                  return (
                    <button
                      key={p}
                      onClick={() => setFilters({ ...filters, page: p })}
                      className={`px-3 py-1 border rounded hover:bg-gray-50 ${
                        filters.page === p ? 'bg-blue-600 text-white hover:bg-blue-700' : ''
                      }`}
                    >
                      {p}
                    </button>
                  )
                })}
              <button
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                disabled={filters.page === pagination.last_page}
                className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingUser ? 'Edit User' : 'Tambah User Baru'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nama</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {editingUser ? 'Password (kosongkan jika tidak diubah)' : 'Password'}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required={!editingUser}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  >
                    {Object.entries(roleLabels).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Cabang</label>
                  <select
                    value={formData.branch_id}
                    onChange={(e) => setFormData({ ...formData, branch_id: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="">Tidak Ada</option>
                    {branches.filter(b => b.is_active).map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="mr-2"
                  />
                  <label className="text-sm">Aktif</label>
                </div>
              </div>
              <div className="flex justify-end space-x-2 mt-6">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm() }}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {createMutation.isPending || updateMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserList