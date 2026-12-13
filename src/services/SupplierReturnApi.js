import api from './api'

export const getSupplierReturns = (params = {}) => {
  return api.get('/supplier-return', {
    params,
  })
}

export const getNumberSupplierReturn = (data) => {
  return api.get('/supplier-return/generate-number-supplier-return', data)
}

export const createSupplierReturn = (data) => {
  return api.post('/supplier-return', data)
}

export const detailSupplierReturn = (id, data) => {
  return api.get(`/supplier-return/${id}`, data)
}

export const getSupplierReturn = (id, data) => {
  return api.get(`/supplier-return/${id}`, data)
}

export const updateSupplierReturn = (id, data) => {
  return api.put(`/supplier-return/${id}`, data)
}

export const deleteSupplierReturn = (id, data) => {
  return api.delete(`/supplier-return/${id}`, data)
}
