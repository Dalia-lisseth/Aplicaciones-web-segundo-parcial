import { supabase } from '../config/supabase'
import type { Pedido, PedidoConUsuario, PedidoCompleto } from '../types/database'

export class PedidosService {
  // Obtener todos los pedidos
  static async getAll(): Promise<Pedido[]> {
    const { data, error } = await supabase
      .from('pedidos')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  // Obtener todos los pedidos con información del usuario
  static async getAllWithUsuario(): Promise<PedidoConUsuario[]> {
    const { data, error } = await supabase
      .from('pedidos')
      .select(`
        *,
        usuario:usuarios(*)
      `)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  // Obtener un pedido completo con usuario y detalles
  static async getCompleto(id: number): Promise<PedidoCompleto | null> {
    const { data, error } = await supabase
      .from('pedidos')
      .select(`
        *,
        usuario:usuarios(*),
        detalles:detalle_pedido(
          *,
          producto:productos(*)
        )
      `)
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  // Obtener pedidos de un usuario específico
  static async getByUserId(userId: string): Promise<Pedido[]> {
    const { data, error } = await supabase
      .from('pedidos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  // Obtener un pedido por ID
  static async getById(id: number): Promise<Pedido | null> {
    const { data, error } = await supabase
      .from('pedidos')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  // Crear un nuevo pedido
  static async create(pedido: Omit<Pedido, 'id' | 'created_at'>): Promise<Pedido> {
    const { data, error } = await supabase
      .from('pedidos')
      .insert([pedido])
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  // Actualizar un pedido
  static async update(id: number, pedido: Partial<Pedido>): Promise<Pedido> {
    const { data, error } = await supabase
      .from('pedidos')
      .update(pedido)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  // Eliminar un pedido
  static async delete(id: number): Promise<void> {
    const { error } = await supabase
      .from('pedidos')
      .delete()
      .eq('id', id)
    
    if (error) throw error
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
    const { data: pedidos, error } = await supabase
      .from('pedidos')
      .select('total, estado')
    
    if (error) throw error

    const total_pedidos = pedidos?.length || 0
    const pedidos_pendientes = pedidos?.filter(p => p.estado === 'pendiente').length || 0
    const pedidos_completados = pedidos?.filter(p => p.estado === 'completado').length || 0
    const pedidos_cancelados = pedidos?.filter(p => p.estado === 'cancelado').length || 0
    const total_ventas = pedidos?.reduce((sum, p) => sum + (parseFloat(p.total) || 0), 0) || 0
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

