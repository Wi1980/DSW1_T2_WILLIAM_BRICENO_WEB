import api from './api'

// Transform camelCase to PascalCase for .NET backend
const toPascalCase = (obj: any) => {
  const result: any = {}
  for (const key in obj) {
    const pascalKey = key.charAt(0).toUpperCase() + key.slice(1)
    result[pascalKey] = obj[key]
  }
  return result
}

export const loanService = {
  getActive: async () => (await api.get('/loans/active')).data,
  create: async (dto: { bookId: number; studentName: string }) => (await api.post('/loans', toPascalCase(dto))).data,
  returnLoan: async (id: number) => await api.post(`/loans/return/${id}`)
}
