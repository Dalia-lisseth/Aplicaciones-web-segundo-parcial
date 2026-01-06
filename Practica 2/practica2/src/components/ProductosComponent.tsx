import React, { useState, useEffect } from 'react'
import { ProductosService } from '../api/productos.service'
import type { Producto } from '../types/database'

export function ProductosComponent() {
  const [productos, setProductos] = useState<Producto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    categoria: '',
    stock: ''
  })

  useEffect(() => {
    loadProductos()
  }, [])

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [success])

  const loadProductos = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await ProductosService.getAll()
      setProductos(data)
    } catch (err) {
      setError('Error al cargar productos: ' + (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setError(null)
      const dataToSave = {
        nombre: formData.nombre,
        descripcion: formData.descripcion || undefined,
        precio: parseFloat(formData.precio),
        categoria: formData.categoria || undefined,
        stock: formData.stock ? parseInt(formData.stock) : undefined
      }

      if (editingId) {
        await ProductosService.update(editingId, dataToSave)
        setSuccess('Producto actualizado correctamente')
      } else {
        await ProductosService.create(dataToSave)
        setSuccess('Producto creado correctamente')
      }

      setShowForm(false)
      setEditingId(null)
      setFormData({ nombre: '', descripcion: '', precio: '', categoria: '', stock: '' })
      await loadProductos()
    } catch (err) {
      setError('Error al guardar producto: ' + (err as Error).message)
    }
  }

  const handleEdit = async (id: number) => {
    try {
      const producto = await ProductosService.getById(id)
      if (producto) {
        setEditingId(id)
        setFormData({
          nombre: producto.nombre,
          descripcion: producto.descripcion || '',
          precio: producto.precio.toString(),
          categoria: producto.categoria || '',
          stock: producto.stock?.toString() || ''
        })
        setShowForm(true)
      }
    } catch (err) {
      setError('Error al cargar producto: ' + (err as Error).message)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return

    try {
      await ProductosService.delete(id)
      setSuccess('Producto eliminado correctamente')
      await loadProductos()
    } catch (err) {
      setError('Error al eliminar producto: ' + (err as Error).message)
    }
  }

  const handleNew = () => {
    setEditingId(null)
    setFormData({ nombre: '', descripcion: '', precio: '', categoria: '', stock: '' })
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({ nombre: '', descripcion: '', precio: '', categoria: '', stock: '' })
  }

  return (
    <div className="section">
      <div className="section-header">
        <h2>Gestión de Productos</h2>
        <button className="btn btn-primary" onClick={handleNew}>
          + Nuevo Producto
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <h3>{editingId ? 'Editar Producto' : 'Nuevo Producto'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nombre *</label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Descripción</label>
              <textarea
                rows={3}
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Precio *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.precio}
                  onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Categoría</label>
                <input
                  type="text"
                  value={formData.categoria}
                  onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Stock</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                />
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

      <div id="productos-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Precio</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7}>Cargando...</td>
              </tr>
            ) : productos.length === 0 ? (
              <tr>
                <td colSpan={7}>No hay productos registrados</td>
              </tr>
            ) : (
              productos.map((producto) => (
                <tr key={producto.id}>
                  <td>{producto.id}</td>
                  <td>{producto.nombre}</td>
                  <td>{producto.descripcion || '-'}</td>
                  <td>${producto.precio.toFixed(2)}</td>
                  <td>{producto.categoria || '-'}</td>
                  <td>{producto.stock ?? '-'}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-edit"
                      onClick={() => handleEdit(producto.id!)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-sm btn-delete"
                      onClick={() => handleDelete(producto.id!)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

