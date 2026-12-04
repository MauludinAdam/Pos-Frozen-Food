import api from './api'

export const getSupplierReturns = (params = {}) => {
  return api.get('/supplier-return', {
    params,
  })
}

export const getNumberSupplierReturn = (data) => {
  return api.get('/supplier-return/generate-number-supplier-return', data)
}
