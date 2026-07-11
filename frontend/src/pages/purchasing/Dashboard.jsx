import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { purchasingService } from '../../services/purchasingService'
import { useAuth } from '../../contexts/AuthContext'

const Dashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalPO: 0,
    pendingApproval: 0,
    totalVendor: 0,
    totalItems: 0,
  })

  // Get purchase orders
  const { data: poData } = useQuery({
    queryKey: ['purchase-orders'],
    queryFn: () => purchasingService.getPurchaseOrders({ per_page: 100 }),
  })

  // Get vendors
  const { data: vendorData } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => purchasingService.getVendors({ per_page: 100 }),
  })

  // Get items
  const { data: itemData } = useQuery({
    queryKey: ['items'],
    queryFn: () => purchasingService.getItems({ per_page: 100 }),
  })

  useEffect(() => {
    let poList = []
    if (poData?.data?.data?.data && Array.isArray(poData.data.data.data)) {
      poList = poData.data.data.data
    } else if (poData?.data?.data && Array.isArray(poData.data.data)) {
      poList = poData.data.data
    }

    // Filter PO bulan ini
    const now = new Date()
    const thisMonth = poList.filter(po => {
      const poDate = new Date(po.tanggal_po)
      return poDate.getMonth() === now.getMonth() && poDate.getFullYear() === now.getFullYear()
    })

    // PO pending approval (submitted)
    const pending = poList.filter(po => po.status === 'submitted')

    let vendors = []
    if (vendorData?.data?.data?.data && Array.isArray(vendorData.data.data.data)) {
      vendors = vendorData.data.data.data
    } else if (vendorData?.data?.data && Array.isArray(vendorData.data.data)) {
      vendors = vendorData.data.data
    }

    let items = []
    if (itemData?.data?.data?.data && Array.isArray(itemData.data.data.data)) {
      items = itemData.data.data.data
    } else if (itemData?.data?.data && Array.isArray(itemData.data.data)) {
      items = itemData.data.data
    }

    setStats({
      totalPO: thisMonth.length,
      pendingApproval: pending.length,
      totalVendor: vendors.length,
      totalItems: items.length,
    })
  }, [poData, vendorData, itemData])

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Purchasing Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total PO Bulan Ini</h3>
          <p className="text-2xl font-bold">{stats.totalPO}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Pending Approval</h3>
          <p className="text-2xl font-bold">{stats.pendingApproval}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Vendor</h3>
          <p className="text-2xl font-bold">{stats.totalVendor}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-500 text-sm">Total Items</h3>
          <p className="text-2xl font-bold">{stats.totalItems}</p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard