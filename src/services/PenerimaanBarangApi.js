import api from './api'

export const getGoodReceipt = (params = {}) => {
  return api.get('/goods-receipt', {
    params,
  })
}

export const getNumberGoodReceipt = (data) => {
  return api.get('/goods-receipt/generate-good-receipt', data)
}

export const createGoodReceipt = (data) => {
  return api.post('/goods-receipt', data)
}

export const detailGoodReceipt = (id, data) => {
  return api.get(`/goods-receipt/${id}`, data)
}

export const deleteGoodReceipt = (id, data) => {
  return api.delete(`/goods-receipt/${id}`, data)
}
