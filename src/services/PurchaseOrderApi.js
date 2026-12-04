import api from './api'

export const getPurchaseOrder = (params = {}) => {
  return api.get('/purchase-order', {
    params,
  })
}

export const getPurchaseOrderNumber = (data) => {
  return api.get('/purchase-order/number-purchase-order', data)
}

export const createPurchaseOrder = (data) => {
  return api.post('/purchase-order', data)
}

export const getPurchaseOrderById = (id, data) => {
  return api.get(`/purchase-order/${id}`, data)
}

export const updatePurchaseOrder = (id, data) => {
  return api.put(`/purchase-order/${id}`, data)
}

export const deletePurchaseOrder = (id, data) => {
  return api.delete(`/purchase-order/${id}`, data)
}
