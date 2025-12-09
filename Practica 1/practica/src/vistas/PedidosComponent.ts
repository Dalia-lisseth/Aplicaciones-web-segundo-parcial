import { PedidosService } from '../api/pedidos.service'
import { UsuariosService } from '../api/usuarios.service'
import type { Pedido, PedidoConUsuario } from '../interfaces/database'
import type { Usuario } from '../interfaces/database'

export class PedidosComponent {
  private container: HTMLElement
  private pedidos: PedidoConUsuario[] = []
  private usuarios: Usuario[] = []
  private editingId: number | null = null

  constructor(container: HTMLElement) {
    this.container = container
    this.loadUsuarios().then(() => {
      this.render()
      this.loadPedidos()
    })
  }

  private async loadUsuarios() {
    try {
      this.usuarios = await UsuariosService.getAll()
    } catch (error) {
      console.error('Error al cargar usuarios:', error)
    }
  }

  private async loadPedidos() {
    try {
      this.pedidos = await PedidosService.getAllWithUsuario()
      this.renderTable()
    } catch (error) {
      this.showError('Error al cargar pedidos: ' + (error as Error).message)
    }
  }

  private render() {
    this.container.innerHTML = `
      <div class="section">
        <div class="section-header">
          <h2>Gestión de Pedidos</h2>
          <button class="btn btn-primary" id="btn-nuevo-pedido">+ Nuevo Pedido</button>
        </div>
        
        <div id="form-pedido" class="form-container" style="display: none;">
          <h3 id="form-title-pedido">Nuevo Pedido</h3>
          <form id="pedido-form">
            <input type="hidden" id="pedido-id" />
            <div class="form-group">
              <label>Usuario *</label>
              <select id="pedido-user-id" required>
                <option value="">Seleccione un usuario</option>
                ${this.usuarios.map(u => `<option value="${u.id}">${u.nombre} (${u.email})</option>`).join('')}
              </select>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Total *</label>
                <input type="number" id="pedido-total" step="0.01" required />
              </div>
              <div class="form-group">
                <label>Estado *</label>
                <select id="pedido-estado" required>
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En Proceso</option>
                  <option value="completado">Completado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">Guardar</button>
              <button type="button" class="btn btn-secondary" id="btn-cancelar-pedido">Cancelar</button>
            </div>
          </form>
        </div>

        <div id="pedidos-table-container">
          <table class="data-table">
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
            <tbody id="pedidos-tbody">
              <tr><td colspan="6">Cargando...</td></tr>
            </tbody>
          </table>
        </div>

        <div id="detalle-pedido-modal" class="modal" style="display: none;">
          <div class="modal-content">
            <div class="modal-header">
              <h3>Detalles del Pedido #<span id="modal-pedido-id"></span></h3>
              <button class="btn-close" id="btn-cerrar-modal">&times;</button>
            </div>
            <div class="modal-body" id="modal-body">
              <div class="loading">Cargando detalles...</div>
            </div>
          </div>
        </div>

        <div id="error-message-pedidos" class="error-message" style="display: none;"></div>
      </div>
    `

    // Event listeners
    document.getElementById('btn-nuevo-pedido')?.addEventListener('click', () => this.showForm())
    document.getElementById('btn-cancelar-pedido')?.addEventListener('click', () => this.hideForm())
    document.getElementById('pedido-form')?.addEventListener('submit', (e) => this.handleSubmit(e))
    document.getElementById('btn-cerrar-modal')?.addEventListener('click', () => this.cerrarModal())
    
    // Cerrar modal al hacer clic fuera
    document.getElementById('detalle-pedido-modal')?.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).id === 'detalle-pedido-modal') {
        this.cerrarModal()
      }
    })
  }

  private renderTable() {
    const tbody = document.getElementById('pedidos-tbody')
    if (!tbody) return

    if (this.pedidos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No hay pedidos registrados</td></tr>'
      return
    }

    tbody.innerHTML = this.pedidos.map(pedido => {
      const pedidoConUsuario = pedido as any
      const usuario = pedidoConUsuario.usuario || this.usuarios.find(u => u.id === pedido.user_id)
      const fecha = pedido.created_at ? new Date(pedido.created_at).toLocaleDateString() : '-'
      const estadoClass = this.getEstadoClass(pedido.estado)
      
      return `
        <tr>
          <td>${pedido.id}</td>
          <td>${usuario?.nombre || pedido.user_id.substring(0, 8)}...</td>
          <td>$${pedido.total.toFixed(2)}</td>
          <td><span class="badge badge-${estadoClass}">${pedido.estado}</span></td>
          <td>${fecha}</td>
          <td>
            <button class="btn btn-sm btn-info" data-id="${pedido.id}" data-action="ver">Ver Detalles</button>
            <button class="btn btn-sm btn-edit" data-id="${pedido.id}" data-action="editar">Editar</button>
            <button class="btn btn-sm btn-delete" data-id="${pedido.id}" data-action="eliminar">Eliminar</button>
          </td>
        </tr>
      `
    }).join('')

    // Event listeners para botones
    tbody.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt((e.target as HTMLElement).getAttribute('data-id') || '0')
        const action = (e.target as HTMLElement).getAttribute('data-action')
        
        switch (action) {
          case 'ver':
            this.verDetalles(id)
            break
          case 'editar':
            this.editPedido(id)
            break
          case 'eliminar':
            this.deletePedido(id)
            break
        }
      })
    })
  }

  private getEstadoClass(estado: string): string {
    const estados: Record<string, string> = {
      'pendiente': 'warning',
      'en_proceso': 'info',
      'completado': 'success',
      'cancelado': 'danger'
    }
    return estados[estado] || 'default'
  }

  private showForm(pedido?: Pedido) {
    const form = document.getElementById('form-pedido')
    const title = document.getElementById('form-title-pedido')
    
    if (form && title) {
      if (pedido) {
        this.editingId = pedido.id || null
        title.textContent = 'Editar Pedido'
        ;(document.getElementById('pedido-id') as HTMLInputElement).value = pedido.id?.toString() || ''
        ;(document.getElementById('pedido-user-id') as HTMLSelectElement).value = pedido.user_id
        ;(document.getElementById('pedido-total') as HTMLInputElement).value = pedido.total.toString()
        ;(document.getElementById('pedido-estado') as HTMLSelectElement).value = pedido.estado
      } else {
        this.editingId = null
        title.textContent = 'Nuevo Pedido'
        ;(document.getElementById('pedido-form') as HTMLFormElement).reset()
      }
      form.style.display = 'block'
    }
  }

  private hideForm() {
    const form = document.getElementById('form-pedido')
    if (form) {
      form.style.display = 'none'
      this.editingId = null
    }
  }

  private async handleSubmit(e: Event) {
    e.preventDefault()
    
    const formData = {
      user_id: (document.getElementById('pedido-user-id') as HTMLSelectElement).value,
      total: parseFloat((document.getElementById('pedido-total') as HTMLInputElement).value),
      estado: (document.getElementById('pedido-estado') as HTMLSelectElement).value
    }

    try {
      if (this.editingId) {
        await PedidosService.update(this.editingId, formData)
        this.showSuccess('Pedido actualizado correctamente')
      } else {
        await PedidosService.create(formData)
        this.showSuccess('Pedido creado correctamente')
      }
      this.hideForm()
      await this.loadPedidos()
    } catch (error) {
      this.showError('Error al guardar pedido: ' + (error as Error).message)
    }
  }

  private async editPedido(id: number) {
    try {
      const pedido = await PedidosService.getById(id)
      if (pedido) {
        this.showForm(pedido)
      }
    } catch (error) {
      this.showError('Error al cargar pedido: ' + (error as Error).message)
    }
  }

  private async deletePedido(id: number) {
    if (!confirm('¿Estás seguro de eliminar este pedido?')) return

    try {
      await PedidosService.delete(id)
      this.showSuccess('Pedido eliminado correctamente')
      await this.loadPedidos()
    } catch (error) {
      this.showError('Error al eliminar pedido: ' + (error as Error).message)
    }
  }

  private showError(message: string) {
    const errorDiv = document.getElementById('error-message-pedidos')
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

  private async verDetalles(id: number) {
    try {
      const pedidoCompleto = await PedidosService.getCompleto(id)
      if (!pedidoCompleto) {
        this.showError('No se pudo cargar el pedido')
        return
      }

      const modal = document.getElementById('detalle-pedido-modal')
      const modalBody = document.getElementById('modal-body')
      const modalId = document.getElementById('modal-pedido-id')
      
      if (modal && modalBody && modalId) {
        modalId.textContent = id.toString()
        
        const usuario = pedidoCompleto.usuario
        const detalles = pedidoCompleto.detalles || []
        const fecha = pedidoCompleto.created_at 
          ? new Date(pedidoCompleto.created_at).toLocaleString('es-ES')
          : '-'
        
        modalBody.innerHTML = `
          <div class="detalle-pedido-info">
            <div class="info-section">
              <h4>Información del Pedido</h4>
              <div class="info-grid">
                <div class="info-item">
                  <strong>Estado:</strong>
                  <span class="badge badge-${this.getEstadoClass(pedidoCompleto.estado)}">${pedidoCompleto.estado}</span>
                </div>
                <div class="info-item">
                  <strong>Total:</strong>
                  <span>$${pedidoCompleto.total.toFixed(2)}</span>
                </div>
                <div class="info-item">
                  <strong>Fecha:</strong>
                  <span>${fecha}</span>
                </div>
                ${pedidoCompleto.notas ? `
                <div class="info-item full-width">
                  <strong>Notas:</strong>
                  <span>${pedidoCompleto.notas}</span>
                </div>
                ` : ''}
              </div>
            </div>

            <div class="info-section">
              <h4>Información del Cliente</h4>
              <div class="info-grid">
                <div class="info-item">
                  <strong>Nombre:</strong>
                  <span>${usuario?.nombre || 'N/A'}</span>
                </div>
                <div class="info-item">
                  <strong>Email:</strong>
                  <span>${usuario?.email || 'N/A'}</span>
                </div>
                ${usuario?.telefono ? `
                <div class="info-item">
                  <strong>Teléfono:</strong>
                  <span>${usuario.telefono}</span>
                </div>
                ` : ''}
                ${usuario?.direccion ? `
                <div class="info-item full-width">
                  <strong>Dirección:</strong>
                  <span>${usuario.direccion}</span>
                </div>
                ` : ''}
              </div>
            </div>

            <div class="info-section">
              <h4>Productos del Pedido</h4>
              ${detalles.length > 0 ? `
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Precio Unit.</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${detalles.map(detalle => {
                    const producto = (detalle as any).producto
                    return `
                      <tr>
                        <td>${producto?.nombre || 'Producto eliminado'}</td>
                        <td>${detalle.cantidad}</td>
                        <td>$${detalle.precio_unitario.toFixed(2)}</td>
                        <td>$${detalle.subtotal.toFixed(2)}</td>
                      </tr>
                    `
                  }).join('')}
                  <tr class="total-row">
                    <td colspan="3"><strong>Total:</strong></td>
                    <td><strong>$${pedidoCompleto.total.toFixed(2)}</strong></td>
                  </tr>
                </tbody>
              </table>
              ` : '<p>No hay productos en este pedido.</p>'}
            </div>
          </div>
        `
        
        modal.style.display = 'flex'
      }
    } catch (error) {
      this.showError('Error al cargar detalles del pedido: ' + (error as Error).message)
    }
  }

  private cerrarModal() {
    const modal = document.getElementById('detalle-pedido-modal')
    if (modal) {
      modal.style.display = 'none'
    }
  }
}

