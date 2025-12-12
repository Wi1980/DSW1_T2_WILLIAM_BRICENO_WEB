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

export const bookService = {
  getAll: async () => (await api.get('/books')).data,
  getById: async (id: number) => (await api.get(`/books/${id}`)).data,
  create: async (dto: any) => (await api.post('/books', toPascalCase(dto))).data,
  update: async (id: number, dto: any) => (await api.put(`/books/${id}`, toPascalCase(dto))).data,
  delete: async (id: number) => await api.delete(`/books/${id}`),
  darBaja: async (id: number, dto: { reason?: string }) => (await api.post(`/books/dar-baja/${id}`, toPascalCase(dto))).data
}
