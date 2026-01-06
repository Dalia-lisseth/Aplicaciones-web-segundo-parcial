import React, { useState, useEffect } from 'react'
import { UsuariosService } from '../api/usuarios.service'
import type { Usuario } from '../types/database'

export function UsuariosComponent() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    direccion: ''
  })

  useEffect(() => {
    loadUsuarios()
  }, [])

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [success])

  const loadUsuarios = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await UsuariosService.getAll()
      setUsuarios(data)
    } catch (err) {
      setError('Error al cargar usuarios: ' + (err as Error).message)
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
        email: formData.email,
        telefono: formData.telefono || undefined,
        direccion: formData.direccion || undefined
      }

      if (editingId) {
        await UsuariosService.update(editingId, dataToSave)
        setSuccess('Usuario actualizado correctamente')
      } else {
        await UsuariosService.create(dataToSave)
        setSuccess('Usuario creado correctamente')
      }
      
      setShowForm(false)
      setEditingId(null)
      setFormData({ nombre: '', email: '', telefono: '', direccion: '' })
      await loadUsuarios()
    } catch (err) {
      setError('Error al guardar usuario: ' + (err as Error).message)
    }
  }

  const handleEdit = async (id: string) => {
    try {
      const usuario = await UsuariosService.getById(id)
      if (usuario) {
        setEditingId(id)
        setFormData({
          nombre: usuario.nombre,
          email: usuario.email,
          telefono: usuario.telefono || '',
          direccion: usuario.direccion || ''
        })
        setShowForm(true)
      }
    } catch (err) {
      setError('Error al cargar usuario: ' + (err as Error).message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return

    try {
      await UsuariosService.delete(id)
      setSuccess('Usuario eliminado correctamente')
      await loadUsuarios()
    } catch (err) {
      setError('Error al eliminar usuario: ' + (err as Error).message)
    }
  }

  const handleNew = () => {
    setEditingId(null)
    setFormData({ nombre: '', email: '', telefono: '', direccion: '' })
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({ nombre: '', email: '', telefono: '', direccion: '' })
  }

  return (
    <div className="section">
      <div className="section-header">
        <h2>Gestión de Usuarios</h2>
        <button className="btn btn-primary" onClick={handleNew}>
          + Nuevo Usuario
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <h3>{editingId ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>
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
              <label>Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Teléfono</label>
                <input
                  type="tel"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <input
                  type="text"
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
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

      <div id="usuarios-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Dirección</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Cargando...</td>
              </tr>
            ) : usuarios.length === 0 ? (
              <tr>
                <td colSpan={6}>No hay usuarios registrados</td>
              </tr>
            ) : (
              usuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <td>{usuario.id?.substring(0, 8)}...</td>
                  <td>{usuario.nombre}</td>
                  <td>{usuario.email}</td>
                  <td>{usuario.telefono || '-'}</td>
                  <td>{usuario.direccion || '-'}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-edit"
                      onClick={() => handleEdit(usuario.id!)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-sm btn-delete"
                      onClick={() => handleDelete(usuario.id!)}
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

