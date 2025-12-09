import './style.css'
import { ProductosComponent } from './components/ProductosComponent'
import { UsuariosComponent } from './components/UsuariosComponent'
import { PedidosComponent } from './components/PedidosComponent'

type View = 'productos' | 'usuarios' | 'pedidos'

class App {
  private currentView: View = 'productos'
  private productosComponent?: ProductosComponent
  private usuariosComponent?: UsuariosComponent
  private pedidosComponent?: PedidosComponent

  constructor() {
    this.render()
    this.navigate('productos')
  }

  private render() {
    const app = document.querySelector<HTMLDivElement>('#app')!
    
    app.innerHTML = `
      <div class="app-container">
        <header class="app-header">
          <h1>☕ Sistema de Gestión de Cafetería</h1>
          <p class="subtitle">Administración de Productos, Usuarios y Pedidos</p>
        </header>

        <nav class="main-nav">
          <button class="nav-btn active" data-view="productos">
            📦 Productos
          </button>
          <button class="nav-btn" data-view="usuarios">
            👥 Usuarios
          </button>
          <button class="nav-btn" data-view="pedidos">
            🛒 Pedidos
          </button>
        </nav>

        <main class="main-content" id="main-content">
          <div class="loading">Cargando...</div>
        </main>
      </div>
    `

    // Event listeners para navegación
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const view = (e.target as HTMLElement).getAttribute('data-view') as View
        this.navigate(view)
      })
    })
  }

  private navigate(view: View) {
    // Si ya estamos en esta vista, no hacer nada
    if (this.currentView === view) return
    
    this.currentView = view

    // Actualizar botones de navegación
    document.querySelectorAll('.nav-btn').forEach(btn => {
      if (btn.getAttribute('data-view') === view) {
        btn.classList.add('active')
      } else {
        btn.classList.remove('active')
      }
    })

    // Renderizar componente correspondiente
    const mainContent = document.getElementById('main-content')!
    
    switch (view) {
      case 'productos':
        if (!this.productosComponent) {
          this.productosComponent = new ProductosComponent(mainContent)
        } else {
          mainContent.innerHTML = ''
          this.productosComponent = new ProductosComponent(mainContent)
        }
        break
      
      case 'usuarios':
        if (!this.usuariosComponent) {
          this.usuariosComponent = new UsuariosComponent(mainContent)
        } else {
          mainContent.innerHTML = ''
          this.usuariosComponent = new UsuariosComponent(mainContent)
        }
        break
      
      case 'pedidos':
        if (!this.pedidosComponent) {
          this.pedidosComponent = new PedidosComponent(mainContent)
        } else {
          mainContent.innerHTML = ''
          this.pedidosComponent = new PedidosComponent(mainContent)
        }
        break
    }
  }
}

// Inicializar la aplicación
new App()
