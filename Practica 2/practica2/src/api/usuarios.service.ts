import type { Usuario } from '../types/database'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qdhainwlrqfjaxuduhak.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkaGFpbndscnFmamF4dWR1aGFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMDI4MTksImV4cCI6MjA3ODY3ODgxOX0.Q-LbIx4xPARWo_EWZiSPNeFDnKSDwDZXhm8Rsx2b3e8'

const API_BASE_URL = `${SUPABASE_URL}/rest/v1`

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'apikey': SUPABASE_ANON_KEY,
  'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
})

export class UsuariosService {
  // Obtener todos los usuarios
  static async getAll(): Promise<Usuario[]> {
    const response = await fetch(`${API_BASE_URL}/usuarios?select=*&order=created_at.desc`, {
      headers: getHeaders()
    })
    if (!response.ok) throw new Error('Error al obtener usuarios')
    return await response.json()
  }

  // Obtener un usuario por ID
  static async getById(id: string): Promise<Usuario | null> {
    const response = await fetch(`${API_BASE_URL}/usuarios?id=eq.${id}&select=*`, {
      headers: getHeaders()
    })
    if (!response.ok) {
      if (response.status === 404) return null
      throw new Error('Error al obtener usuario')
    }
    const data = await response.json()
    return data.length > 0 ? data[0] : null
  }

  // Crear un nuevo usuario
  static async create(usuario: Omit<Usuario, 'id' | 'created_at'>): Promise<Usuario> {
    const response = await fetch(`${API_BASE_URL}/usuarios?select=*`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(usuario)
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al crear usuario' }))
      throw new Error(error.message || 'Error al crear usuario')
    }
    const data = await response.json()
    return Array.isArray(data) ? data[0] : data
  }

  // Actualizar un usuario
  static async update(id: string, usuario: Partial<Usuario>): Promise<Usuario> {
    const response = await fetch(`${API_BASE_URL}/usuarios?id=eq.${id}&select=*`, {
      method: 'PATCH',
      headers: {
        ...getHeaders(),
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(usuario)
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al actualizar usuario' }))
      throw new Error(error.message || 'Error al actualizar usuario')
    }
    const data = await response.json()
    return Array.isArray(data) ? data[0] : data
  }

  // Eliminar un usuario
  static async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/usuarios?id=eq.${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    if (!response.ok) throw new Error('Error al eliminar usuario')
  }
}
