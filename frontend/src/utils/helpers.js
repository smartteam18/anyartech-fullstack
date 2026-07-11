// frontend/src/utils/helpers.js

export const safeArray = (data, fallback = []) => {
  console.log('🔍 safeArray input:', data)
  
  // Jika data adalah array langsung
  if (Array.isArray(data)) {
    console.log('✅ Data is array:', data.length)
    return data
  }
  
  // Jika data adalah object dengan properti data
  if (data && typeof data === 'object') {
    // Cek data.data (format Laravel pagination)
    if (data.data && Array.isArray(data.data)) {
      console.log('✅ Data.data is array:', data.data.length)
      return data.data
    }
    // Cek data.data.data (nested)
    if (data.data && data.data.data && Array.isArray(data.data.data)) {
      console.log('✅ Data.data.data is array:', data.data.data.length)
      return data.data.data
    }
    // Cek data.items (alternatif)
    if (data.items && Array.isArray(data.items)) {
      console.log('✅ Data.items is array:', data.items.length)
      return data.items
    }
  }
  
  console.warn('⚠️ No array found, returning fallback:', fallback)
  return fallback
}