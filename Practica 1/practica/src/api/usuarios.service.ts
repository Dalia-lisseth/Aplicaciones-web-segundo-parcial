import { supabase } from '../config/supabase'
import type { Usuario } from '../types/database'

export class UsuariosService {
  // Obtener todos los usuarios
  static async getAll(): Promise<Usuario[]> {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  // Obtener un usuario por ID
  static async getById(id: string): Promise<Usuario | null> {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }

  // Crear un nuevo usuario
  static async create(usuario: Omit<Usuario, 'id' | 'created_at'>): Promise<Usuario> {
    const { data, error } = await supabase
      .from('usuarios')
      .insert([usuario])
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  // Actualizar un usuario
  static async update(id: string, usuario: Partial<Usuario>): Promise<Usuario> {
    const { data, error } = await supabase
      .from('usuarios')
      .update(usuario)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }

  // Eliminar un usuario
  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('usuarios')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

