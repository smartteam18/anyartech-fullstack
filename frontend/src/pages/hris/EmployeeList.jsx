import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { employeeService } from '../../services/employeeService'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { PlusIcon, PencilIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline'

const EmployeeList = () => {
  const { user } = useAuth()
  const [filters, setFilters] = useState({
    search: '',
    branch_id: '',
    division: '',
    level: '',
    status: '',
    page: 1,
    per_page: 100,
  })

  const queryClient = useQueryClient()

  const { data: employeesData, isLoading: employeesLoading, refetch: refetchEmployees } = useQuery({
    queryKey: ['employees', filters],
    queryFn: () => employeeService.getEmployees(filters),
  })

  const { data: branchesData, isLoading: branchesLoading } = useQuery({
    queryKey: ['branches-filter'],
    queryFn: () => employeeService.getBranches({ per_page: 100 }),
  })

  const { data: positionsData, isLoading: positionsLoading } = useQuery({
    queryKey: ['positions-filter'],
    queryFn: () => employeeService.getPositions({ per_page: 100 }),
  })

  const deleteMutation = useMutation({
    mutationFn: employeeService.deleteEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries(['employees'])
      toast.success('Karyawan berhasil dihapus')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus karyawan')
    },
  })

  let employees = []
  let pagination = {}

  if (employeesData?.data?.data?.data && Array.isArray(employeesData.data.data.data)) {
    employees = employeesData.data.data.data
    pagination = employeesData.data.data
  } else if (employeesData?.data?.data && Array.isArray(employeesData.data.data)) {
    employees = employeesData.data.data
    pagination = employeesData.data
  } else if (employeesData?.data && Array.isArray(employeesData.data)) {
    employees = employeesData.data
  }

  let branches = []
  if (branchesData?.data?.data?.data && Array.isArray(branchesData.data.data.data)) {
    branches = branchesData.data.data.data
  } else if (branchesData?.data?.data && Array.isArray(branchesData.data.data)) {
    branches = branchesData.data.data
  } else if (branchesData?.data && Array.isArray(branchesData.data)) {
    branches = branchesData.data
  }

  let positions = []
  if (positionsData?.data?.data?.data && Array.isArray(positionsData.data.data.data)) {
    positions = positionsData.data.data.data
  } else if (positionsData?.data?.data && Array.isArray(positionsData.data.data)) {
    positions = positionsData.data.data
  } else if (positionsData?.data && Array.isArray(positionsData.data)) {
    positions = positionsData.data
  }

  const divisions = [...new Set(positions.map(p => p.division).filter(Boolean))]

  const statusColors = {
    aktif: 'bg-green-100 text-green-700',
    nonaktif: 'bg-red-100 text-red-700',
    kontrak_berakhir: 'bg-yellow-100 text-yellow-700',
  }

  const handleDelete = (id) => {
    if (window.confirm('Yakin ingin menghapus karyawan ini?')) {
      deleteMutation.mutate(id)
    }
  }

  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage })
    refetchEmployees()
  }

  if (employeesLoading || branchesLoading || positionsLoading) {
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Daftar Karyawan</h1>
        <Link
          to="/hris/employees/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-1" />
          Tambah Karyawan
        </Link>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <input
            type="text"
            placeholder="Cari karyawan..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          />
          <select
            value={filters.branch_id}
            onChange={(e) => setFilters({ ...filters, branch_id: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="">Semua Cabang</option>
            {branches.filter(b => b.is_active).map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <select
            value={filters.division}
            onChange={(e) => setFilters({ ...filters, division: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="">Semua Divisi</option>
            {divisions.map(div => (
              <option key={div} value={div}>{div}</option>
            ))}
          </select>
          <select
            value={filters.level}
            onChange={(e) => setFilters({ ...filters, level: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="">Semua Level</option>
            <option value="1">Staff</option>
            <option value="2">Supervisor</option>
            <option value="3">Manager</option>
            <option value="4">Direktur</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
            <option value="kontrak_berakhir">Kontrak Berakhir</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">NIK</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cabang</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jabatan</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {employees.length > 0 ? (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{emp.nomor_induk_karyawan}</td>
                    <td className="px-4 py-3 text-sm font-medium">{emp.nama_lengkap}</td>
                    <td className="px-4 py-3 text-sm">{emp.branch?.name || '-'}</td>
                    <td className="px-4 py-3 text-sm">{emp.position?.name || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${statusColors[emp.status] || 'bg-gray-100'}`}>
                        {emp.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex space-x-2">
                        <Link
                          to={`/hris/employees/${emp.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/hris/employees/${emp.id}/edit`}
                          className="text-green-600 hover:text-green-800"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </Link>
                        {(user?.role === 'superadmin' || user?.role === 'admin_hrd') && (
                          <button
                            onClick={() => handleDelete(emp.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    Tidak ada data karyawan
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
                onClick={() => handlePageChange(pagination.current_page - 1)}
                disabled={pagination.current_page === 1}
                className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                let page = pagination.current_page
                if (pagination.last_page <= 5) {
                  page = i + 1
                } else if (pagination.current_page <= 3) {
                  page = i + 1
                } else if (pagination.current_page >= pagination.last_page - 2) {
                  page = pagination.last_page - 4 + i
                } else {
                  page = pagination.current_page - 2 + i
                }
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 border rounded hover:bg-gray-50 ${
                      pagination.current_page === page ? 'bg-blue-600 text-white hover:bg-blue-700' : ''
                    }`}
                  >
                    {page}
                  </button>
                )
              })}
              <button
                onClick={() => handlePageChange(pagination.current_page + 1)}
                disabled={pagination.current_page === pagination.last_page}
                className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EmployeeList