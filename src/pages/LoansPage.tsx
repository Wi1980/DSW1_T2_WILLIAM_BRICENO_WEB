import { useEffect, useState } from 'react'
import { loanService } from '../services/loanService'
import { bookService } from '../services/bookService'

type Loan = { id: number; bookId: number; bookTitle: string; studentName: string; loanDate: string; status: string }
type Book = { id: number; title: string; stock: number }

export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [form, setForm] = useState({ bookId: 0, studentName: '' })
  const [message, setMessage] = useState<{ type: 'success' | 'error' | ''; text: string }>({ type: '', text: '' })
  const [showAllBooks, setShowAllBooks] = useState(false)

  const load = async () => {
    try {
      setLoans(await loanService.getActive())
      setBooks(await bookService.getAll())
    } catch {
      setMessage({ type: 'error', text: 'Error al cargar datos' })
    }
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await loanService.create(form)
      setMessage({ type: 'success', text: 'Préstamo registrado' })
      setForm({ bookId: 0, studentName: '' })
      load()
    } catch (err:any) {
      console.error('Error completo:', err)
      console.error('Response data:', err?.response?.data)
      console.error('Response status:', err?.response?.status)
      const msg = err?.response?.data?.error ?? err?.response?.data?.message ?? err?.message ?? 'Error del servidor'
      setMessage({ type: 'error', text: String(msg) })
    }
  }

  const handleReturn = async (id: number) => {
    try { await loanService.returnLoan(id); setMessage({ type: 'success', text: 'Préstamo devuelto' }); load() } catch { setMessage({ type: 'error', text: 'Error al devolver' }) }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Gestión de Préstamos</h1>
      </div>
      <div className="page-content">
        {message.text && <div className={`message message-${message.type}`}>{message.text}</div>}

        <div className="section-box">
          <div className="section-header">
            <h3>Registrar Nuevo Préstamo</h3>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Seleccionar Libro</label>
                <select value={form.bookId} onChange={e => setForm({ ...form, bookId: Number(e.target.value) })} required>
                  <option value={0}>-- Seleccionar libro disponible --</option>
                  {(showAllBooks ? books : books.filter(b => b.stock > 0)).map(b => (
                    <option key={b.id} value={b.id}>{b.title} (Stock: {b.stock}){b.stock === 0 ? ' — SIN STOCK' : ''}</option>
                  ))}
                </select>
                <div style={{ marginTop: 8 }}>
                  <label className="show-stock-toggle" style={{ display: 'inline-flex', alignItems: 'center' }}>
                    <input className="show-stock-checkbox" type="checkbox" checked={showAllBooks} onChange={e => setShowAllBooks(e.target.checked)} />
                    <span style={{ marginLeft: 8, fontSize: 13, color: 'var(--muted)' }}>Mostrar libros sin stock</span>
                  </label>
                </div>
                {form.bookId !== 0 && books.find(b => b.id === form.bookId && b.stock === 0) && (
                  <div style={{ marginTop: 8, fontSize: 13, color: 'var(--danger)', fontWeight: 600 }}>⚠️ Este libro no tiene stock disponible</div>
                )}
              </div>
              <div className="form-group">
                <label>Nombre del Estudiante</label>
                <input value={form.studentName} onChange={e => setForm({ ...form, studentName: e.target.value })} required placeholder="Ingrese nombre completo" />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" type="submit">Registrar Préstamo</button>
            </div>
          </form>
        </div>

        <div className="section-box">
          <div className="section-header">
            <h3>Préstamos Activos</h3>
            <span className="section-badge">{loans.length} {loans.length === 1 ? 'préstamo' : 'préstamos'}</span>
          </div>
          {loans.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📖</div>
              <p>No hay préstamos activos</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr><th>Libro</th><th>Estudiante</th><th>Fecha Préstamo</th><th>Estado</th><th>Acciones</th></tr>
                </thead>
                <tbody>
                  {loans.map(l => (
                    <tr key={l.id}>
                      <td><strong>{l.bookTitle}</strong></td>
                      <td>{l.studentName}</td>
                      <td>{new Date(l.loanDate).toLocaleString('es-ES')}</td>
                      <td><span style={{color: 'var(--warning)', fontWeight: 600}}>{l.status}</span></td>
                      <td><button className="btn btn-info" onClick={() => handleReturn(l.id)}>Devolver</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
