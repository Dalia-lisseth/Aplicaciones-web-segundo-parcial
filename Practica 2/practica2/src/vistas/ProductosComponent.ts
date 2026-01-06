import { ProductosService } from '../api/productos.service'
import type { Producto } from '../interfaces/database'

export class ProductosComponent {
  private container: HTMLElement
  private productos: Producto[] = []
  private editingId: number | null = null

  constructor(container: HTMLElement) {
    this.container = container
    this.render()
    this.loadProductos()
  }

  private async loadProductos() {
    try {
      this.productos = await ProductosService.getAll()
      this.renderTable()
    } catch (error) {
      this.showError('Error al cargar productos: ' + (error as Error).message)
    }
  }

  private render() {
    this.container.innerHTML = `
      <div class="section">
        <div class="section-header">
          <h2>Gestión de Productos</h2>
          <button class="btn btn-primary" id="btn-nuevo-producto">+ Nuevo Producto</button>
        </div>
        
        <div id="form-producto" class="form-container" style="display: none;">
          <h3 id="form-title-producto">Nuevo Producto</h3>
          <form id="producto-form">
            <input type="hidden" id="producto-id" />
            <div class="form-group">
              <label>Nombre *</label>
              <input type="text" id="producto-nombre" required />
            </div>
            <div class="form-group">
              <label>Descripción</label>
              <textarea id="producto-descripcion" rows="3"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Precio *</label>
                <input type="number" id="producto-precio" step="0.01" required />
              </div>
              <div class="form-group">
                <label>Categoría</label>
                <input type="text" id="producto-categoria" />
              </div>
              <div class="form-group">
                <label>Stock</label>
                <input type="number" id="producto-stock" />
              </div>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary">Guardar</button>
              <button type="button" class="btn btn-secondary" id="btn-cancelar-producto">Cancelar</button>
            </div>
          </form>
        </div>

        <div id="productos-table-container">
          <table class="data-table">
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
            <tbody id="productos-tbody">
              <tr><td colspan="7">Cargando...</td></tr>
            </tbody>
          </table>
        </div>

        <div id="error-message-productos" class="error-message" style="display: none;"></div>
      </div>
    `

    // Event listeners
    document.getElementById('btn-nuevo-producto')?.addEventListener('click', () => this.showForm())
    document.getElementById('btn-cancelar-producto')?.addEventListener('click', () => this.hideForm())
    document.getElementById('producto-form')?.addEventListener('submit', (e) => this.handleSubmit(e))
  }

  private renderTable() {
    const tbody = document.getElementById('productos-tbody')
    if (!tbody) return

    if (this.productos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7">No hay productos registrados</td></tr>'
      return
    }

    tbody.innerHTML = this.productos.map(producto => `
      <tr>
        <td>${producto.id}</td>
        <td>${producto.nombre}</td>
        <td>${producto.descripcion || '-'}</td>
        <td>$${producto.precio.toFixed(2)}</td>
        <td>${producto.categoria || '-'}</td>
        <td>${producto.stock ?? '-'}</td>
        <td>
          <button class="btn btn-sm btn-edit" data-id="${producto.id}">Editar</button>
          <button class="btn btn-sm btn-delete" data-id="${producto.id}">Eliminar</button>
        </td>
      </tr>
    `).join('')

    // Event listeners para botones
    tbody.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt((e.target as HTMLElement).getAttribute('data-id') || '0')
        this.editProducto(id)
      })
    })

    tbody.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt((e.target as HTMLElement).getAttribute('data-id') || '0')
        this.deleteProducto(id)
      })
    })
  }

  private showForm(producto?: Producto) {
    const form = document.getElementById('form-producto')
    const title = document.getElementById('form-title-producto')
    
    if (form && title) {
      if (producto) {
        this.editingId = producto.id || null
        title.textContent = 'Editar Producto'
        ;(document.getElementById('producto-id') as HTMLInputElement).value = producto.id?.toString() || ''
        ;(document.getElementById('producto-nombre') as HTMLInputElement).value = producto.nombre
        ;(document.getElementById('producto-descripcion') as HTMLTextAreaElement).value = producto.descripcion || ''
        ;(document.getElementById('producto-precio') as HTMLInputElement).value = producto.precio.toString()
        ;(document.getElementById('producto-categoria') as HTMLInputElement).value = producto.categoria || ''
        ;(document.getElementById('producto-stock') as HTMLInputElement).value = producto.stock?.toString() || ''
      } else {
        this.editingId = null
        title.textContent = 'Nuevo Producto'
        ;(document.getElementById('producto-form') as HTMLFormElement).reset()
      }
      form.style.display = 'block'
    }
  }

  private hideForm() {
    const form = document.getElementById('form-producto')
    if (form) {
      form.style.display = 'none'
      this.editingId = null
    }
  }

  private async handleSubmit(e: Event) {
    e.preventDefault()
    
    const formData = {
      nombre: (document.getElementById('producto-nombre') as HTMLInputElement).value,
      descripcion: (document.getElementById('producto-descripcion') as HTMLTextAreaElement).value,
      precio: parseFloat((document.getElementById('producto-precio') as HTMLInputElement).value),
      categoria: (document.getElementById('producto-categoria') as HTMLInputElement).value,
      stock: parseInt((document.getElementById('producto-stock') as HTMLInputElement).value) || undefined
    }

    try {
      if (this.editingId) {
        await ProductosService.update(this.editingId, formData)
        this.showSuccess('Producto actualizado correctamente')
      } else {
        await ProductosService.create(formData)
        this.showSuccess('Producto creado correctamente')
      }
      this.hideForm()
      await this.loadProductos()
    } catch (error) {
      this.showError('Error al guardar producto: ' + (error as Error).message)
    }
  }

  private async editProducto(id: number) {
    try {
      const producto = await ProductosService.getById(id)
      if (producto) {
        this.showForm(producto)
      }
    } catch (error) {
      this.showError('Error al cargar producto: ' + (error as Error).message)
    }
  }

  private async deleteProducto(id: number) {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return

    try {
      await ProductosService.delete(id)
      this.showSuccess('Producto eliminado correctamente')
      await this.loadProductos()
    } catch (error) {
      this.showError('Error al eliminar producto: ' + (error as Error).message)
    }
  }

  private showError(message: string) {
    const errorDiv = document.getElementById('error-message-productos')
    if (errorDiv) {
      errorDiv.textContent = message
      errorDiv.style.display = 'block'
      setTimeout(() => {
        errorDiv.style.display = 'none'
      }, 5000)
    }
  }

  private showSuccess(message: string) {
    // Crear mensaje de éxito temporal
    const successDiv = document.createElement('div')
    successDiv.className = 'success-message'
    successDiv.textContent = message
    this.container.appendChild(successDiv)
    setTimeout(() => successDiv.remove(), 3000)
  }
}


