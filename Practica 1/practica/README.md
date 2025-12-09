# ☕ Sistema de Gestión de Cafetería

Sistema completo de gestión para una cafetería desarrollado con TypeScript, Vite y Supabase.

## 🚀 Características

- **Gestión de Productos**: Crear, editar, eliminar y listar productos del menú
- **Gestión de Usuarios**: Administrar clientes y sus datos
- **Gestión de Pedidos**: Crear y gestionar pedidos con estados (pendiente, en proceso, completado, cancelado)
- **Interfaz Moderna**: Diseño responsive y fácil de usar
- **Integración con Supabase**: Base de datos en tiempo real

## 📋 Requisitos Previos

- Node.js (versión 18 o superior)
- npm o yarn
- Cuenta en Supabase con las siguientes tablas creadas:
  - `productos`
  - `usuarios`
  - `pedidos`

## 🛠️ Instalación

1. Clona o descarga el proyecto
2. Instala las dependencias:
```bash
npm install
```

3. Configura las variables de entorno:
   - Copia el archivo `.env.example` a `.env`
   - Reemplaza los valores con tus credenciales de Supabase:
   ```
   VITE_SUPABASE_URL=tu_url_de_supabase
   VITE_SUPABASE_ANON_KEY=tu_clave_anonima
   ```

## 🗄️ Estructura de Base de Datos

### Tabla: productos
- `id` (int4, primary key, auto increment)
- `nombre` (text, required)
- `descripcion` (text, optional)
- `precio` (numeric, required)
- `categoria` (text, optional)
- `stock` (int4, optional)
- `created_at` (timestamp, auto)

### Tabla: usuarios
- `id` (uuid, primary key, default: gen_random_uuid())
- `nombre` (text, required)
- `email` (text, required, unique)
- `telefono` (text, optional)
- `direccion` (text, optional)
- `created_at` (timestamp, auto)

### Tabla: pedidos
- `id` (int4, primary key, auto increment)
- `user_id` (uuid, foreign key -> usuarios.id)
- `total` (numeric, required)
- `estado` (text, required) - valores: 'pendiente', 'en_proceso', 'completado', 'cancelado'
- `created_at` (timestamp, auto)

## 🚀 Ejecutar la Aplicación

### Modo Desarrollo
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### Compilar para Producción
```bash
npm run build
```

### Vista Previa de Producción
```bash
npm run preview
```

## 📁 Estructura del Proyecto

```
practica/
├── src/
│   ├── components/          # Componentes de la UI
│   │   ├── ProductosComponent.ts
│   │   ├── UsuariosComponent.ts
│   │   └── PedidosComponent.ts
│   ├── services/            # Servicios para interactuar con Supabase
│   │   ├── productos.service.ts
│   │   ├── usuarios.service.ts
│   │   └── pedidos.service.ts
│   ├── config/              # Configuración
│   │   └── supabase.ts
│   ├── types/               # Tipos TypeScript
│   │   └── database.ts
│   ├── main.ts              # Punto de entrada
│   └── style.css            # Estilos globales
├── index.html
├── package.json
└── tsconfig.json
```

## 🎨 Funcionalidades

### Productos
- ✅ Listar todos los productos
- ✅ Crear nuevo producto
- ✅ Editar producto existente
- ✅ Eliminar producto
- ✅ Validación de campos requeridos

### Usuarios
- ✅ Listar todos los usuarios
- ✅ Crear nuevo usuario
- ✅ Editar usuario existente
- ✅ Eliminar usuario
- ✅ Validación de email

### Pedidos
- ✅ Listar todos los pedidos
- ✅ Crear nuevo pedido (asociado a un usuario)
- ✅ Editar pedido (cambiar estado y total)
- ✅ Eliminar pedido
- ✅ Visualización de estado con badges de colores
- ✅ Mostrar nombre del usuario asociado

## 🔧 Tecnologías Utilizadas

- **TypeScript**: Lenguaje de programación
- **Vite**: Herramienta de construcción
- **Supabase**: Backend como servicio (BaaS)
- **CSS3**: Estilos modernos con variables CSS

## 📝 Notas

- Asegúrate de configurar correctamente las políticas RLS (Row Level Security) en Supabase según tus necesidades de seguridad
- Los estados de pedidos son: `pendiente`, `en_proceso`, `completado`, `cancelado`
- El campo `total` en pedidos debe ser un número decimal

## 🐛 Solución de Problemas

### Error de conexión a Supabase
- Verifica que las variables de entorno estén correctamente configuradas
- Asegúrate de que la URL y la clave anónima sean correctas
- Verifica que las tablas existan en tu proyecto de Supabase

### Error al cargar datos
- Verifica que las políticas RLS permitan las operaciones necesarias
- Asegúrate de que los nombres de las tablas coincidan exactamente

## 📄 Licencia

Este proyecto es de uso educativo.

