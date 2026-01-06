import { UsuariosService } from '../api/usuarios.service'
import type { Usuario } from '../interfaces/database'

export class UsuariosComponent {
  private container: HTMLElement
  private usuarios: Usuario[] = []
  private editingId: string | null = null

  constructor(container: HTMLElement) {
    this.container = container
    this.render()
    this.loadUsuarios()
  }

  private async loadUsuarios() {
    try {
      this.usuarios = await UsuariosService.getAll()
      this.renderTable()
    } catch (error) {
      this.showError('Error al cargar usuarios: ' + (error as Error).message)
    }
  }

  private render() {
    this.container.innerHTML = `
      <div class="section">
        <div class="section-header">
          <h2>Gestión de Usuarios</h2>
          <button class="btn btn-primary" id="btn-nuevo-usuario">+ Nuevo Usuario</button>
        </div>
        
        <div id="form-usuario" class="form-container" style="display: none;">
          <h3 id="form-title-usuario">Nuevo Usuario</h3>
          <form id="usuario-form">
            <input type="hidden" id="usuario-id" />
            <div class="form-group">
              <label>Nombre *</label>
              <input type="text" id="usuario-nombre" required />
            </div>
            <div class="form-group">
              <label>Email *</label>
              <input type="email" id="usuario-email" required />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Teléfono</label>
                <input type="tel" id="usuario-telefono" />
              </div>
              <div class="form-group">
                <label>Dirección</label>
                <input type="text" id="usuario-direccion" />
              </div>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">Guardar</button>
              <button type="button" class="btn btn-secondary" id="btn-cancelar-usuario">Cancelar</button>
            </div>
          </form>
        </div>

        <div id="usuarios-table-container">
          <table class="data-table">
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
            <tbody id="usuarios-tbody">
              <tr><td colspan="6">Cargando...</td></tr>
            </tbody>
          </table>
        </div>

        <div id="error-message-usuarios" class="error-message" style="display: none;"></div>
      </div>
    `

    // Event listeners
    document.getElementById('btn-nuevo-usuario')?.addEventListener('click', () => this.showForm())
    document.getElementById('btn-cancelar-usuario')?.addEventListener('click', () => this.hideForm())
    document.getElementById('usuario-form')?.addEventListener('submit', (e) => this.handleSubmit(e))
  }

  private renderTable() {
    const tbody = document.getElementById('usuarios-tbody')
    if (!tbody) return

    if (this.usuarios.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No hay usuarios registrados</td></tr>'
      return
    }

    tbody.innerHTML = this.usuarios.map(usuario => `
      <tr>
        <td>${usuario.id?.substring(0, 8)}...</td>
        <td>${usuario.nombre}</td>
        <td>${usuario.email}</td>
        <td>${usuario.telefono || '-'}</td>
        <td>${usuario.direccion || '-'}</td>
        <td>
          <button class="btn btn-sm btn-edit" data-id="${usuario.id}">Editar</button>
          <button class="btn btn-sm btn-delete" data-id="${usuario.id}">Eliminar</button>
        </td>
      </tr>
    `).join('')

    // Event listeners para botones
    tbody.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.target as HTMLElement).getAttribute('data-id') || ''
        this.editUsuario(id)
      })
    })

    tbody.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.target as HTMLElement).getAttribute('data-id') || ''
        this.deleteUsuario(id)
      })
    })
  }

  private showForm(usuario?: Usuario) {
    const form = document.getElementById('form-usuario')
    const title = document.getElementById('form-title-usuario')
    
    if (form && title) {
      if (usuario) {
        this.editingId = usuario.id || null
        title.textContent = 'Editar Usuario'
        ;(document.getElementById('usuario-id') as HTMLInputElement).value = usuario.id || ''
        ;(document.getElementById('usuario-nombre') as HTMLInputElement).value = usuario.nombre
        ;(document.getElementById('usuario-email') as HTMLInputElement).value = usuario.email
        ;(document.getElementById('usuario-telefono') as HTMLInputElement).value = usuario.telefono || ''
        ;(document.getElementById('usuario-direccion') as HTMLInputElement).value = usuario.direccion || ''
      } else {
        this.editingId = null
        title.textContent = 'Nuevo Usuario'
        ;(document.getElementById('usuario-form') as HTMLFormElement).reset()
      }
      form.style.display = 'block'
    }
  }

  private hideForm() {
    const form = document.getElementById('form-usuario')
    if (form) {
      form.style.display = 'none'
      this.editingId = null
    }
  }

  private async handleSubmit(e: Event) {
    e.preventDefault()
    
    const formData = {
      nombre: (document.getElementById('usuario-nombre') as HTMLInputElement).value,
      email: (document.getElementById('usuario-email') as HTMLInputElement).value,
      telefono: (document.getElementById('usuario-telefono') as HTMLInputElement).value || undefined,
      direccion: (document.getElementById('usuario-direccion') as HTMLInputElement).value || undefined
    }

    try {
      if (this.editingId) {
        await UsuariosService.update(this.editingId, formData)
        this.showSuccess('Usuario actualizado correctamente')
      } else {
        await UsuariosService.create(formData)
        this.showSuccess('Usuario creado correctamente')
      }
      this.hideForm()
      await this.loadUsuarios()
    } catch (error) {
      this.showError('Error al guardar usuario: ' + (error as Error).message)
    }
  }

  private async editUsuario(id: string) {
    try {
      const usuario = await UsuariosService.getById(id)
      if (usuario) {
        this.showForm(usuario)
      }
    } catch (error) {
      this.showError('Error al cargar usuario: ' + (error as Error).message)
    }
  }

  private async deleteUsuario(id: string) {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return

    try {
      await UsuariosService.delete(id)
      this.showSuccess('Usuario eliminado correctamente')
      await this.loadUsuarios()
    } catch (error) {
      this.showError('Error al eliminar usuario: ' + (error as Error).message)
    }
  }

  private showError(message: string) {
    const errorDiv = document.getElementById('error-message-usuarios')
    if (errorDiv) {
      errorDiv.textContent = message
      errorDiv.style.display = 'block'
      setTimeout(() => {
        errorDiv.style.display = 'none'
      }, 5000)
    }
  }

  private showSuccess(message: string) {
    const successDiv = document.createElement('div')
    successDiv.className = 'success-message'
    successDiv.textContent = message
    this.container.appendChild(successDiv)
    setTimeout(() => successDiv.remove(), 3000)
  }
}


