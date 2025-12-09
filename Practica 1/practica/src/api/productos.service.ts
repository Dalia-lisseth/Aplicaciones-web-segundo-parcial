import { supabase } from '../config/supabase'
import type { Producto } from '../types/database'

export class ProductosService {
  // Obtener todos los productos
  static async getAll(): Promise<Producto[]> {
    const { data, error } = await supabase
      .from('productos')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  // Obtener un producto por ID
  static async getById(id: number): Promise<Producto | null> {
    const { data, error } = await supabase
      .from('productos')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  // Crear un nuevo producto
  static async create(producto: Omit<Producto, 'id' | 'created_at'>): Promise<Producto> {
    const { data, error } = await supabase
      .from('productos')
      .insert([producto])
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  // Actualizar un producto
  static async update(id: number, producto: Partial<Producto>): Promise<Producto> {
    const { data, error } = await supabase
      .from('productos')
      .update(producto)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  // Eliminar un producto
  static async delete(id: number): Promise<void> {
    const { error } = await supabase
      .from('productos')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

