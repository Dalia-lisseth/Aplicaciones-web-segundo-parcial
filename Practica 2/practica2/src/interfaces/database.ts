// Tipos para las entidades de la base de datos

// Enums - usando tipos union en lugar de enum para compatibilidad
export type EstadoPedido = 'pendiente' | 'en_proceso' | 'completado' | 'cancelado'

export const EstadoPedidoValues = {
  PENDIENTE: 'pendiente' as const,
  EN_PROCESO: 'en_proceso' as const,
  COMPLETADO: 'completado' as const,
  CANCELADO: 'cancelado' as const
}

export type CategoriaProducto = 'bebidas' | 'comida' | 'postres' | 'snacks' | 'otros'

export const CategoriaProductoValues = {
  BEBIDAS: 'bebidas' as const,
  COMIDA: 'comida' as const,
  POSTRES: 'postres' as const,
  SNACKS: 'snacks' as const,
  OTROS: 'otros' as const
}

// Interfaces principales
export interface Producto {
  id?: number
  nombre: string
  descripcion?: string
  precio: number
  categoria?: string
  stock?: number
  imagen_url?: string
  activo?: boolean
  created_at?: string
  updated_at?: string
}

export interface Usuario {
  id?: string // UUID
  nombre: string
  email: string
  telefono?: string
  direccion?: string
  fecha_nacimiento?: string
  created_at?: string
  updated_at?: string
}

export interface Pedido {
  id?: number
  user_id: string // UUID - referencia a usuarios
  total: number
  estado: string // 'pendiente', 'en_proceso', 'completado', 'cancelado'
  notas?: string
  fecha_entrega?: string
  created_at?: string
  updated_at?: string
}

// Interface para la relación muchos a muchos entre pedidos y productos
export interface DetallePedido {
  id?: number
  pedido_id: number // Foreign key a pedidos
  producto_id: number // Foreign key a productos
  cantidad: number
  precio_unitario: number // Precio al momento de la compra
  subtotal: number // cantidad * precio_unitario
  created_at?: string
}

// Interfaces para vistas combinadas (joins)
export interface PedidoConUsuario extends Pedido {
  usuario?: Usuario
}

export interface PedidoCompleto extends Pedido {
  usuario?: Usuario
  detalles?: DetallePedidoConProducto[]
}

export interface DetallePedidoConProducto extends DetallePedido {
  producto?: Producto
}

export interface ProductoConStock extends Producto {
  stock_disponible?: number
  stock_reservado?: number
}

// Interfaces para estadísticas y reportes
export interface EstadisticasPedidos {
  total_pedidos: number
  pedidos_pendientes: number
  pedidos_completados: number
  pedidos_cancelados: number
  total_ventas: number
  promedio_pedido: number
}

export interface EstadisticasProductos {
  producto_id: number
  producto_nombre: string
  cantidad_vendida: number
  total_ventas: number
  veces_pedido: number
}

export interface EstadisticasUsuarios {
  usuario_id: string
  usuario_nombre: string
  total_pedidos: number
  total_gastado: number
  promedio_pedido: number
  ultimo_pedido?: string
}

// Interfaces para respuestas de API
export interface ApiResponse<T> {
  data: T | null
  error: string | null
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  totalPages: number
}

// Tipos para formularios
export type ProductoFormData = Omit<Producto, 'id' | 'created_at' | 'updated_at'>
export type UsuarioFormData = Omit<Usuario, 'id' | 'created_at' | 'updated_at'>
export type PedidoFormData = Omit<Pedido, 'id' | 'created_at' | 'updated_at'>
export type DetallePedidoFormData = Omit<DetallePedido, 'id' | 'created_at'>

// Tipos para filtros y búsquedas
export interface FiltroProductos {
  categoria?: string
  precio_min?: number
  precio_max?: number
  stock_min?: number
  activo?: boolean
  busqueda?: string
}

export interface FiltroPedidos {
  estado?: string
  user_id?: string
  fecha_desde?: string
  fecha_hasta?: string
  total_min?: number
  total_max?: number
}

export interface FiltroUsuarios {
  busqueda?: string
  email?: string
  telefono?: string
}


