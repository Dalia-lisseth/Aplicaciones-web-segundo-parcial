import type { DetallePedido, DetallePedidoConProducto } from '../types/database'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://qdhainwlrqfjaxuduhak.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkaGFpbndscnFmamF4dWR1aGFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMxMDI4MTksImV4cCI6MjA3ODY3ODgxOX0.Q-LbIx4xPARWo_EWZiSPNeFDnKSDwDZXhm8Rsx2b3e8'

const API_BASE_URL = `${SUPABASE_URL}/rest/v1`

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'apikey': SUPABASE_ANON_KEY,
  'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
})

export class DetallePedidoService {
  // Obtener todos los detalles de un pedido
  static async getByPedidoId(pedidoId: number): Promise<DetallePedidoConProducto[]> {
    const response = await fetch(
      `${API_BASE_URL}/detalle_pedido?select=*,producto:productos(*)&pedido_id=eq.${pedidoId}&order=id.asc`,
      {
        headers: getHeaders()
      }
    )
    if (!response.ok) throw new Error('Error al obtener detalles del pedido')
    return await response.json()
  }

  // Obtener un detalle por ID
  static async getById(id: number): Promise<DetallePedidoConProducto | null> {
    const response = await fetch(
      `${API_BASE_URL}/detalle_pedido?select=*,producto:productos(*)&id=eq.${id}`,
      {
        headers: getHeaders()
      }
    )
    if (!response.ok) {
      if (response.status === 404) return null
      throw new Error('Error al obtener detalle')
    }
    const data = await response.json()
    return data.length > 0 ? data[0] : null
  }

  // Crear un nuevo detalle de pedido
  static async create(detalle: Omit<DetallePedido, 'id' | 'created_at'>): Promise<DetallePedido> {
    // Calcular subtotal si no se proporciona
    const subtotal = detalle.subtotal || detalle.cantidad * detalle.precio_unitario

    const response = await fetch(`${API_BASE_URL}/detalle_pedido?select=*`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({ ...detalle, subtotal })
    })
    if (!response.ok) throw new Error('Error al crear detalle')
    const data = await response.json()
    return Array.isArray(data) ? data[0] : data
  }

  // Crear múltiples detalles de pedido
  static async createMany(detalles: Omit<DetallePedido, 'id' | 'created_at'>[]): Promise<DetallePedido[]> {
    // Calcular subtotales
    const detallesConSubtotal = detalles.map(detalle => ({
      ...detalle,
      subtotal: detalle.subtotal || detalle.cantidad * detalle.precio_unitario
    }))

    const response = await fetch(`${API_BASE_URL}/detalle_pedido?select=*`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(detallesConSubtotal)
    })
    if (!response.ok) throw new Error('Error al crear detalles')
    return await response.json()
  }

  // Actualizar un detalle de pedido
  static async update(id: number, detalle: Partial<DetallePedido>): Promise<DetallePedido> {
    // Recalcular subtotal si se actualiza cantidad o precio
    if (detalle.cantidad !== undefined || detalle.precio_unitario !== undefined) {
      const detalleActual = await this.getById(id)
      if (detalleActual) {
        const cantidad = detalle.cantidad ?? detalleActual.cantidad
        const precio = detalle.precio_unitario ?? detalleActual.precio_unitario
        detalle.subtotal = cantidad * precio
      }
    }

    const response = await fetch(`${API_BASE_URL}/detalle_pedido?id=eq.${id}&select=*`, {
      method: 'PATCH',
      headers: {
        ...getHeaders(),
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(detalle)
    })
    if (!response.ok) throw new Error('Error al actualizar detalle')
    const data = await response.json()
    return Array.isArray(data) ? data[0] : data
  }

  // Eliminar un detalle de pedido
  static async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/detalle_pedido?id=eq.${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    if (!response.ok) throw new Error('Error al eliminar detalle')
  }

  // Eliminar todos los detalles de un pedido
  static async deleteByPedidoId(pedidoId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/detalle_pedido?pedido_id=eq.${pedidoId}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    if (!response.ok) throw new Error('Error al eliminar detalles del pedido')
  }
}
