import type { Pedido, PedidoConUsuario, PedidoCompleto } from '../types/database'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qdhainwlrqfjaxuduhak.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkaGFpbndscnFmamF4dWR1aGFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMDI4MTksImV4cCI6MjA3ODY3ODgxOX0.Q-LbIx4xPARWo_EWZiSPNeFDnKSDwDZXhm8Rsx2b3e8'

const API_BASE_URL = `${SUPABASE_URL}/rest/v1`

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'apikey': SUPABASE_ANON_KEY,
  'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
})

export class PedidosService {
  // Obtener todos los pedidos
  static async getAll(): Promise<Pedido[]> {
    const response = await fetch(`${API_BASE_URL}/pedidos?select=*&order=created_at.desc`, {
      headers: getHeaders()
    })
    if (!response.ok) throw new Error('Error al obtener pedidos')
    return await response.json()
  }

  // Obtener todos los pedidos con información del usuario
  static async getAllWithUsuario(): Promise<PedidoConUsuario[]> {
    const response = await fetch(
      `${API_BASE_URL}/pedidos?select=*,usuario:usuarios(*)&order=created_at.desc`,
      {
        headers: getHeaders()
      }
    )
    if (!response.ok) throw new Error('Error al obtener pedidos con usuario')
    return await response.json()
  }

  // Obtener un pedido completo con usuario y detalles
  static async getCompleto(id: number): Promise<PedidoCompleto | null> {
    const response = await fetch(
      `${API_BASE_URL}/pedidos?id=eq.${id}&select=*,usuario:usuarios(*),detalles:detalle_pedido(*,producto:productos(*))`,
      {
        headers: getHeaders()
      }
    )
    if (!response.ok) {
      if (response.status === 404) return null
      throw new Error('Error al obtener pedido completo')
    }
    const data = await response.json()
    return data.length > 0 ? data[0] : null
  }

  // Obtener pedidos de un usuario específico
  static async getByUserId(userId: string): Promise<Pedido[]> {
    const response = await fetch(
      `${API_BASE_URL}/pedidos?select=*&user_id=eq.${userId}&order=created_at.desc`,
      {
        headers: getHeaders()
      }
    )
    if (!response.ok) throw new Error('Error al obtener pedidos del usuario')
    return await response.json()
  }

  // Obtener un pedido por ID
  static async getById(id: number): Promise<Pedido | null> {
    const response = await fetch(`${API_BASE_URL}/pedidos?id=eq.${id}&select=*`, {
      headers: getHeaders()
    })
    if (!response.ok) {
      if (response.status === 404) return null
      throw new Error('Error al obtener pedido')
    }
    const data = await response.json()
    return data.length > 0 ? data[0] : null
  }

  // Crear un nuevo pedido
  static async create(pedido: Omit<Pedido, 'id' | 'created_at'>): Promise<Pedido> {
    const response = await fetch(`${API_BASE_URL}/pedidos?select=*`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(pedido)
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al crear pedido' }))
      throw new Error(error.message || 'Error al crear pedido')
    }
    const data = await response.json()
    return Array.isArray(data) ? data[0] : data
  }

  // Actualizar un pedido
  static async update(id: number, pedido: Partial<Pedido>): Promise<Pedido> {
    const response = await fetch(`${API_BASE_URL}/pedidos?id=eq.${id}&select=*`, {
      method: 'PATCH',
      headers: {
        ...getHeaders(),
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(pedido)
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Error al actualizar pedido' }))
      throw new Error(error.message || 'Error al actualizar pedido')
    }
    const data = await response.json()
    return Array.isArray(data) ? data[0] : data
  }

  // Eliminar un pedido
  static async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/pedidos?id=eq.${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    if (!response.ok) throw new Error('Error al eliminar pedido')
  }

  // Obtener estadísticas de pedidos
  static async getEstadisticas(): Promise<{
    total_pedidos: number
    pedidos_pendientes: number
    pedidos_completados: number
    pedidos_cancelados: number
    total_ventas: number
    promedio_pedido: number
  }> {
    const pedidos = await this.getAll()
    const total_pedidos = pedidos.length
    const pedidos_pendientes = pedidos.filter(p => p.estado === 'pendiente').length
    const pedidos_completados = pedidos.filter(p => p.estado === 'completado').length
    const pedidos_cancelados = pedidos.filter(p => p.estado === 'cancelado').length
    const total_ventas = pedidos.reduce(
      (sum, p) => sum + (typeof p.total === 'number' ? p.total : parseFloat(String(p.total)) || 0),
      0
    )
    const promedio_pedido = total_pedidos > 0 ? total_ventas / total_pedidos : 0

    return {
      total_pedidos,
      pedidos_pendientes,
      pedidos_completados,
      pedidos_cancelados,
      total_ventas,
      promedio_pedido
    }
  }
}
