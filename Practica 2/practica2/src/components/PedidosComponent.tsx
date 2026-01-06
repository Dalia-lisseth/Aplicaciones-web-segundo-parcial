import React, { useState, useEffect } from 'react'
import { PedidosService } from '../api/pedidos.service'
import { UsuariosService } from '../api/usuarios.service'
import type { Pedido, PedidoConUsuario, PedidoCompleto } from '../types/database'
import type { Usuario } from '../types/database'

export function PedidosComponent() {
  const [pedidos, setPedidos] = useState<PedidoConUsuario[]>([])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [pedidoDetalle, setPedidoDetalle] = useState<PedidoCompleto | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    user_id: '',
    total: '',
    estado: 'pendiente'
  })

  useEffect(() => {
    loadUsuarios()
    loadPedidos()
  }, [])

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [success])

  const loadUsuarios = async () => {
    try {
      const data = await UsuariosService.getAll()
      setUsuarios(data)
    } catch (err) {
      console.error('Error al cargar usuarios:', err)
    }
  }

  const loadPedidos = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await PedidosService.getAllWithUsuario()
      setPedidos(data)
    } catch (err) {
      setError('Error al cargar pedidos: ' + (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setError(null)
      const dataToSave = {
        user_id: formData.user_id,
        total: parseFloat(formData.total),
        estado: formData.estado
      }

      if (editingId) {
        await PedidosService.update(editingId, dataToSave)
        setSuccess('Pedido actualizado correctamente')
      } else {
        await PedidosService.create(dataToSave)
        setSuccess('Pedido creado correctamente')
      }

      setShowForm(false)
      setEditingId(null)
      setFormData({ user_id: '', total: '', estado: 'pendiente' })
      await loadPedidos()
    } catch (err) {
      setError('Error al guardar pedido: ' + (err as Error).message)
    }
  }

  const handleEdit = async (id: number) => {
    try {
      const pedido = await PedidosService.getById(id)
      if (pedido) {
        setEditingId(id)
        setFormData({
          user_id: pedido.user_id,
          total: pedido.total.toString(),
          estado: pedido.estado
        })
        setShowForm(true)
      }
    } catch (err) {
      setError('Error al cargar pedido: ' + (err as Error).message)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este pedido?')) return

    try {
      await PedidosService.delete(id)
      setSuccess('Pedido eliminado correctamente')
      await loadPedidos()
    } catch (err) {
      setError('Error al eliminar pedido: ' + (err as Error).message)
    }
  }

  const handleViewDetails = async (id: number) => {
    try {
      const pedidoCompleto = await PedidosService.getCompleto(id)
      if (pedidoCompleto) {
        setPedidoDetalle(pedidoCompleto)
        setShowModal(true)
      }
    } catch (err) {
      setError('Error al cargar detalles del pedido: ' + (err as Error).message)
    }
  }

  const handleNew = () => {
    setEditingId(null)
    setFormData({ user_id: '', total: '', estado: 'pendiente' })
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({ user_id: '', total: '', estado: 'pendiente' })
  }

  const getEstadoClass = (estado: string): string => {
    const estados: Record<string, string> = {
      'pendiente': 'warning',
      'en_proceso': 'info',
      'completado': 'success',
      'cancelado': 'danger'
    }
    return estados[estado] || 'default'
  }

  const getUsuarioNombre = (pedido: PedidoConUsuario): string => {
    const pedidoConUsuario = pedido as any
    const usuario = pedidoConUsuario.usuario || usuarios.find(u => u.id === pedido.user_id)
    return usuario?.nombre || pedido.user_id.substring(0, 8) + '...'
  }

  return (
    <div className="section">
      <div className="section-header">
        <h2>Gestión de Pedidos</h2>
        <button className="btn btn-primary" onClick={handleNew}>
          + Nuevo Pedido
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <h3>{editingId ? 'Editar Pedido' : 'Nuevo Pedido'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Usuario *</label>
              <select
                value={formData.user_id}
                onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
                required
              >
                <option value="">Seleccione un usuario</option>
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre} ({u.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Total *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.total}
                  onChange={(e) => setFormData({ ...formData, total: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Estado *</label>
                <select
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  required
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En Proceso</option>
                  <option value="completado">Completado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Guardar</button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {error && (
        <div className="error-message">{error}</div>
      )}

      {success && (
        <div className="success-message">{success}</div>
      )}

      <div id="pedidos-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Cargando...</td>
              </tr>
            ) : pedidos.length === 0 ? (
              <tr>
                <td colSpan={6}>No hay pedidos registrados</td>
              </tr>
            ) : (
              pedidos.map((pedido) => {
                const fecha = pedido.created_at ? new Date(pedido.created_at).toLocaleDateString() : '-'
                const estadoClass = getEstadoClass(pedido.estado)
                return (
                  <tr key={pedido.id}>
                    <td>{pedido.id}</td>
                    <td>{getUsuarioNombre(pedido)}</td>
                    <td>${pedido.total.toFixed(2)}</td>
                    <td>
                      <span className={`badge badge-${estadoClass}`}>{pedido.estado}</span>
                    </td>
                    <td>{fecha}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-info"
                        onClick={() => handleViewDetails(pedido.id!)}
                      >
                        Ver Detalles
                      </button>
                      <button
                        className="btn btn-sm btn-edit"
                        onClick={() => handleEdit(pedido.id!)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-delete"
                        onClick={() => handleDelete(pedido.id!)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && pedidoDetalle && (
        <div
          className="modal"
          style={{ display: 'flex' }}
          onClick={(e) => {
            if ((e.target as HTMLElement).className === 'modal') {
              setShowModal(false)
            }
          }}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h3>Detalles del Pedido #{pedidoDetalle.id}</h3>
              <button className="btn-close" onClick={() => setShowModal(false)}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="detalle-pedido-info">
                <div className="info-section">
                  <h4>Información del Pedido</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <strong>Estado:</strong>
                      <span className={`badge badge-${getEstadoClass(pedidoDetalle.estado)}`}>
                        {pedidoDetalle.estado}
                      </span>
                    </div>
                    <div className="info-item">
                      <strong>Total:</strong>
                      <span>${pedidoDetalle.total.toFixed(2)}</span>
                    </div>
                    <div className="info-item">
                      <strong>Fecha:</strong>
                      <span>
                        {pedidoDetalle.created_at
                          ? new Date(pedidoDetalle.created_at).toLocaleString('es-ES')
                          : '-'}
                      </span>
                    </div>
                    {pedidoDetalle.notas && (
                      <div className="info-item full-width">
                        <strong>Notas:</strong>
                        <span>{pedidoDetalle.notas}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="info-section">
                  <h4>Información del Cliente</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <strong>Nombre:</strong>
                      <span>{pedidoDetalle.usuario?.nombre || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                      <strong>Email:</strong>
                      <span>{pedidoDetalle.usuario?.email || 'N/A'}</span>
                    </div>
                    {pedidoDetalle.usuario?.telefono && (
                      <div className="info-item">
                        <strong>Teléfono:</strong>
                        <span>{pedidoDetalle.usuario.telefono}</span>
                      </div>
                    )}
                    {pedidoDetalle.usuario?.direccion && (
                      <div className="info-item full-width">
                        <strong>Dirección:</strong>
                        <span>{pedidoDetalle.usuario.direccion}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="info-section">
                  <h4>Productos del Pedido</h4>
                  {pedidoDetalle.detalles && pedidoDetalle.detalles.length > 0 ? (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Producto</th>
                          <th>Cantidad</th>
                          <th>Precio Unit.</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pedidoDetalle.detalles.map((detalle, idx) => {
                          const producto = (detalle as any).producto
                          return (
                            <tr key={idx}>
                              <td>{producto?.nombre || 'Producto eliminado'}</td>
                              <td>{detalle.cantidad}</td>
                              <td>${detalle.precio_unitario.toFixed(2)}</td>
                              <td>${detalle.subtotal.toFixed(2)}</td>
                            </tr>
                          )
                        })}
                        <tr className="total-row">
                          <td colSpan={3}>
                            <strong>Total:</strong>
                          </td>
                          <td>
                            <strong>${pedidoDetalle.total.toFixed(2)}</strong>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  ) : (
                    <p>No hay productos en este pedido.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

