import type { Producto } from '../types/database'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qdhainwlrqfjaxuduhak.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkaGFpbndscnFmamF4dWR1aGFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMDI4MTksImV4cCI6MjA3ODY3ODgxOX0.Q-LbIx4xPARWo_EWZiSPNeFDnKSDwDZXhm8Rsx2b3e8'

const API_BASE_URL = `${SUPABASE_URL}/rest/v1`

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'apikey': SUPABASE_ANON_KEY,
  'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
})

export class ProductosService {
  // Obtener todos los productos
  static async getAll(): Promise<Producto[]> {
    const response = await fetch(`${API_BASE_URL}/productos?select=*&order=created_at.desc`, {
      headers: getHeaders()
    })
    if (!response.ok) throw new Error('Error al obtener productos')
    return await response.json()
  }

  // Obtener un producto por ID
  static async getById(id: number): Promise<Producto | null> {
    const response = await fetch(`${API_BASE_URL}/productos?id=eq.${id}&select=*`, {
      headers: getHeaders()
    })
    if (!response.ok) {
      if (response.status === 404) return null
      throw new Error('Error al obtener producto')
    }
    const data = await response.json()
    return data.length > 0 ? data[0] : null
  }

  // Crear un nuevo producto
  static async create(producto: Omit<Producto, 'id' | 'created_at'>): Promise<Producto> {
    const response = await fetch(`${API_BASE_URL}/productos?select=*`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(producto)
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al crear producto' }))
      throw new Error(error.message || 'Error al crear producto')
    }
    const data = await response.json()
    return Array.isArray(data) ? data[0] : data
  }

  // Actualizar un producto
  static async update(id: number, producto: Partial<Producto>): Promise<Producto> {
    const response = await fetch(`${API_BASE_URL}/productos?id=eq.${id}&select=*`, {
      method: 'PATCH',
      headers: {
        ...getHeaders(),
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(producto)
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al actualizar producto' }))
      throw new Error(error.message || 'Error al actualizar producto')
    }
    const data = await response.json()
    return Array.isArray(data) ? data[0] : data
  }

  // Eliminar un producto
  static async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/productos?id=eq.${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    if (!response.ok) throw new Error('Error al eliminar producto')
  }
}
