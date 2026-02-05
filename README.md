# Tienda de Celulares (CellStore Pro)

Una plataforma de comercio electrónico moderna y completa para la venta de dispositivos móviles y accesorios, construida con **SvelteKit** y **Node.js**.

## 🚀 Características Principales

### 🛒 Tienda (Cliente)
*   **Catálogo Premium**: Visualización moderna de productos con variantes (colores, almacenamiento).
*   **Carrito Inteligente**: Gestión de stock en tiempo real y persistencia local.
*   **Checkout Completo**:
    *   Gestión de Direcciones de envío.
    *   Billetera Digital (Simulación de tarjetas).
    *   Integración (simulada) con PayPal.
*   **Perfil de Usuario**: Historial de pedidos y gestión de datos personales.

### 🛡️ Administración (Panel de Control)
*   **Dashboard Intuitivo**: Métricas clave y accesos directos.
*   **Gestión de Productos**: Añadir/Editar/Eliminar inventario.
*   **Sistema de Cupones**: Creación de descuentos por porcentaje, fecha límite y límites de uso.
*   **Gestión de Pedidos**:
    *   Vista detallada (Items, Dirección, Método de Pago).
    *   Control de estados (Pendiente, Completado, Cancelado).

---

## 🛠️ Tecnologías Utilizadas

*   **Frontend**: SvelteKit, Lucide Icons, CSS Variables (Diseño responsivo).
*   **Backend**: Node.js, Express, JWT (Autenticación).
*   **Base de Datos**: MariaDB (SQL).

---

## ⚙️ Instalación y Configuración

Sigue estos pasos para desplegar el proyecto localmente.

### 1. Base de Datos
1.  Asegúrate de tener **MariaDB** o MySQL instalado.
2.  Importa el script consolidado para crear la estructura completa:
    ```sql
    SOURCE database/tienda_celulares_full.sql;
    ```
    *Esto creará la base de datos `tienda_celulares`, las tablas y datos de prueba (usuario admin, productos demo).*

### 2. Backend (Servidor API)
1.  Navega a la carpeta `backend`:
    ```bash
    cd backend
    ```
2.  Instala las dependencias:
    ```bash
    npm install
    ```
3.  Configura el archivo `.env` (si no existe, créalo):
    ```env
    PORT=3000
    DB_HOST=127.0.0.1
    DB_USER=tu_usuario
    DB_PASSWORD=tu_contraseña
    DB_NAME=tienda_celulares
    JWT_SECRET=supersecretkey123
    ```
4.  Inicia el servidor:
    ```bash
    npm run dev
    ```

### 3. Frontend (Cliente Web)
1.  Navega a la carpeta `frontend`:
    ```bash
    cd frontend
    ```
2.  Instala las dependencias:
    ```bash
    npm install
    ```
3.  Inicia la aplicación:
    ```bash
    npm run dev
    ```
4.  Abre tu navegador en `http://localhost:5173`.

### 4. Docker (Recomendado)
¡Despliega todo el stack con un solo comando!

1. Asegúrate de tener Docker instalado.
2. Ejecuta:
   ```bash
   docker-compose up --build
   ```
3. La aplicación estará disponible en `http://localhost:5173` y el API en `http://localhost:3000`.

---

## 🔑 Credenciales de Prueba

**Administrador:**
*   Email: `admin@cellstore.com`
*   Password: `admin123`

**Usuario Demo:**
*   Puedes registrar uno nuevo o usar datos generados.

---

Desarrollado con ❤️ para ofrecer la mejor experiencia de compra móvil.
