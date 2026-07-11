import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { employeeService } from '../../services/employeeService'
import { useAuth } from '../../contexts/AuthContext'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

const Dashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalBranches: 0,
    totalPositions: 0,
    expiringContracts: 0,
  })
  const [employees, setEmployees] = useState([])

  const { data: employeesData, isLoading: employeesLoading, refetch: refetchEmployees } = useQuery({
    queryKey: ['employees'],
    queryFn: () => employeeService.getEmployees({ per_page: 100 }),
    retry: 1,
  })

  const { data: branchesData, isLoading: branchesLoading, refetch: refetchBranches } = useQuery({
    queryKey: ['branches'],
    queryFn: () => employeeService.getBranches({ per_page: 100 }),
    retry: 1,
  })

  const { data: positionsData, isLoading: positionsLoading, refetch: refetchPositions } = useQuery({
    queryKey: ['positions'],
    queryFn: () => employeeService.getPositions({ per_page: 100 }),
    retry: 1,
  })

  useEffect(() => {
    let employeeList = []
    
    if (employeesData?.data?.data?.data && Array.isArray(employeesData.data.data.data)) {
      employeeList = employeesData.data.data.data
    } else if (employeesData?.data?.data && Array.isArray(employeesData.data.data)) {
      employeeList = employeesData.data.data
    } else if (employeesData?.data && Array.isArray(employeesData.data)) {
      employeeList = employeesData.data
    }
    
    setEmployees(employeeList)
    
    if (employeeList.length > 0) {
      const active = employeeList.filter(e => e.status === 'aktif')
      const expiring = employeeList.filter(e => 
        e.tanggal_akhir_kontrak && 
        new Date(e.tanggal_akhir_kontrak) <= new Date(Date.now() + 30*24*60*60*1000) &&
        new Date(e.tanggal_akhir_kontrak) >= new Date()
      )
      setStats(prev => ({
        ...prev,
        totalEmployees: active.length,
        expiringContracts: expiring.length,
      }))
    }
    
    let branchList = []
    if (branchesData?.data?.data?.data && Array.isArray(branchesData.data.data.data)) {
      branchList = branchesData.data.data.data
    } else if (branchesData?.data?.data && Array.isArray(branchesData.data.data)) {
      branchList = branchesData.data.data
    } else if (branchesData?.data && Array.isArray(branchesData.data)) {
      branchList = branchesData.data
    }
    if (branchList.length > 0) {
      setStats(prev => ({
        ...prev,
        totalBranches: branchList.length,
      }))
    }
    
    let positionList = []
    if (positionsData?.data?.data?.data && Array.isArray(positionsData.data.data.data)) {
      positionList = positionsData.data.data.data
    } else if (positionsData?.data?.data && Array.isArray(positionsData.data.data)) {
      positionList = positionsData.data.data
    } else if (positionsData?.data && Array.isArray(positionsData.data)) {
      positionList = positionsData.data
    }
    if (positionList.length > 0) {
      setStats(prev => ({
        ...prev,
        totalPositions: positionList.length,
      }))
    }
    
  }, [employeesData, branchesData, positionsData])

  useEffect(() => {
    if (user) {
      refetchEmployees()
      refetchBranches()
      refetchPositions()
    }
  }, [user])

  const getDivisionBreakdown = () => {
    if (!Array.isArray(employees) || employees.length === 0) return []
    
    const divisions = {}
    employees.forEach(emp => {
      if (emp.position?.division) {
        divisions[emp.position.division] = (divisions[emp.position.division] || 0) + 1
      }
    })
    return Object.entries(divisions).map(([name, count]) => ({ name, count }))
  }

  const divisionBreakdown = getDivisionBreakdown()

  const isLoading = employeesLoading || branchesLoading || positionsLoading

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">HRIS Dashboard</h1>
        <span className="text-sm text-gray-500">
          Welcome, {user?.name} ({user?.role})
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm">Total Karyawan Aktif</h3>
          <p className="text-3xl font-bold text-blue-600">{stats.totalEmployees}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
          <h3 className="text-gray-500 text-sm">Total Cabang</h3>
          <p className="text-3xl font-bold text-green-600">{stats.totalBranches}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-500">
          <h3 className="text-gray-500 text-sm">Total Jabatan</h3>
          <p className="text-3xl font-bold text-purple-600">{stats.totalPositions}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
          <h3 className="text-gray-500 text-sm">Kontrak Akan Berakhir</h3>
          <p className="text-3xl font-bold text-red-600">{stats.expiringContracts}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Breakdown Karyawan per Divisi</h2>
          {divisionBreakdown.length > 0 ? (
            <div className="space-y-2">
              {divisionBreakdown.map((div, idx) => (
                <div key={idx} className="flex items-center">
                  <span className="w-32 text-sm">{div.name}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-4">
                    <div 
                      className="bg-blue-500 h-4 rounded-full" 
                      style={{ width: `${stats.totalEmployees > 0 ? (div.count / stats.totalEmployees) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="ml-2 text-sm font-semibold">{div.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Belum ada data</p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">
            Karyawan Kontrak Akan Berakhir (30 hari)
          </h2>
          {stats.expiringContracts > 0 ? (
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {employees
                .filter(e => e.tanggal_akhir_kontrak && 
                  new Date(e.tanggal_akhir_kontrak) <= new Date(Date.now() + 30*24*60*60*1000) &&
                  new Date(e.tanggal_akhir_kontrak) >= new Date()
                )
                .map(emp => (
                  <div key={emp.id} className="flex justify-between items-center border-b pb-2">
                    <div>
                      <p className="font-medium">{emp.nama_lengkap}</p>
                      <p className="text-sm text-gray-500">
                        {emp.position?.name || '-'} - {emp.branch?.name || '-'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-red-600">
                        Berakhir: {emp.tanggal_akhir_kontrak ? format(new Date(emp.tanggal_akhir_kontrak), 'dd MMM yyyy', { locale: id }) : '-'}
                      </p>
                      <Link 
                        to={`/hris/employees/${emp.id}`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Lihat Detail
                      </Link>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Tidak ada kontrak yang akan berakhir</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard