import { supabase } from '../config/supabase'
import type { DetallePedido, DetallePedidoConProducto } from '../types/database'

export class DetallePedidoService {
  // Obtener todos los detalles de un pedido
  static async getByPedidoId(pedidoId: number): Promise<DetallePedidoConProducto[]> {
    const { data, error } = await supabase
      .from('detalle_pedido')
      .select(`
        *,
        producto:productos(*)
      `)
      .eq('pedido_id', pedidoId)
      .order('id', { ascending: true })
    
    if (error) throw error
    return data || []
  }

  // Obtener un detalle por ID
  static async getById(id: number): Promise<DetallePedidoConProducto | null> {
    const { data, error } = await supabase
      .from('detalle_pedido')
      .select(`
        *,
        producto:productos(*)
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  // Crear un nuevo detalle de pedido
  static async create(detalle: Omit<DetallePedido, 'id' | 'created_at'>): Promise<DetallePedido> {
    // Calcular subtotal si no se proporciona
    const subtotal = detalle.subtotal || (detalle.cantidad * detalle.precio_unitario)
    
    const { data, error } = await supabase
      .from('detalle_pedido')
      .insert([{ ...detalle, subtotal }])
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  // Crear múltiples detalles de pedido
  static async createMany(detalles: Omit<DetallePedido, 'id' | 'created_at'>[]): Promise<DetallePedido[]> {
    // Calcular subtotales
    const detallesConSubtotal = detalles.map(detalle => ({
      ...detalle,
      subtotal: detalle.subtotal || (detalle.cantidad * detalle.precio_unitario)
    }))
    
    const { data, error } = await supabase
      .from('detalle_pedido')
      .insert(detallesConSubtotal)
      .select()
    
    if (error) throw error
    return data || []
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
    
    const { data, error } = await supabase
      .from('detalle_pedido')
      .update(detalle)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  // Eliminar un detalle de pedido
  static async delete(id: number): Promise<void> {
    const { error } = await supabase
      .from('detalle_pedido')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }

  // Eliminar todos los detalles de un pedido
  static async deleteByPedidoId(pedidoId: number): Promise<void> {
    const { error } = await supabase
      .from('detalle_pedido')
      .delete()
      .eq('pedido_id', pedidoId)
    
    if (error) throw error
  }
}

