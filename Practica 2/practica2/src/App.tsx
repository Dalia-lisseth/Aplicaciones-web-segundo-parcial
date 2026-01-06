import { useState } from 'react'
import { UsuariosComponent } from './components/UsuariosComponent'
import { ProductosComponent } from './components/ProductosComponent'
import { PedidosComponent } from './components/PedidosComponent'
import './style.css'

type TabType = 'usuarios' | 'productos' | 'pedidos'

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('usuarios')

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Sistema de Gestión</h1>
        <p className="subtitle">Gestión de Usuarios, Productos y Pedidos</p>
      </header>

      <nav className="main-nav">
        <button
          className={`nav-btn ${activeTab === 'usuarios' ? 'active' : ''}`}
          onClick={() => setActiveTab('usuarios')}
        >
          👥 Usuarios
        </button>
        <button
          className={`nav-btn ${activeTab === 'productos' ? 'active' : ''}`}
          onClick={() => setActiveTab('productos')}
        >
          📦 Productos
        </button>
        <button
          className={`nav-btn ${activeTab === 'pedidos' ? 'active' : ''}`}
          onClick={() => setActiveTab('pedidos')}
        >
          🛒 Pedidos
        </button>
      </nav>

      <main className="main-content">
        {activeTab === 'usuarios' && <UsuariosComponent />}
        {activeTab === 'productos' && <ProductosComponent />}
        {activeTab === 'pedidos' && <PedidosComponent />}
      </main>
    </div>
  )
}

export default App
