# Control de Depósitos — descripción funcional

Qué hace la aplicación y cómo está armada. Desde la versión 2.0 es **genérica**:
el mismo código sirve para cualquier empresa, cambiando solo `config/` (ver
`README.md`, `NUEVA-EMPRESA.md` y `PERSONALIZAR.md`). Los nombres que aparecen
acá ("Insumos", "Depósitos", "Sectores"…) son los por defecto: cada empresa
puede renombrarlos en pantalla.

> El **patrón técnico** (no-build, Firebase, GitHub Pages, multi-empresa) está en `ARQUITECTURA.md`.

## 1. Qué es

Aplicación web para que el área de operaciones de una empresa administre:

- **Insumos**: productos consumibles (stock que entra por compra y sale por consumo/uso), con control de cantidades, costo promedio ponderado y movimientos históricos.
- **Activos**: bienes físicos individuales o agrupados (muebles, sillas, cortinas, etc.) que se ubican físicamente en el depósito (Piso → Rack → Fila → Columna) y se identifican con una ficha pública accesible por código QR.

Es una SPA (single-page app) sin backend propio: todo el estado vive en Firebase (Firestore + Authentication) y el front es HTML/JS plano servido como sitio estático en GitHub Pages.

## 2. Arquitectura (resumen)

- **Sin build step**: React 18 (UMD) + Babel Standalone vía CDN, JSX compilado en el navegador. No hay npm/webpack.
- **Firebase Authentication** (email/password) para login de usuarios del sistema.
- **Firestore** como base de datos en tiempo real.
- **Firestore Security Rules** como capa real de autorización (el archivo `permissions.js` solo oculta/muestra botones en la UI, no es seguridad).
- **GitHub Pages** como hosting estático.
- Detalle técnico completo de este patrón: ver `ARQUITECTURA.md`.

## 3. Estructura de archivos

Ver la sección "Estructura" del `README.md`. Lo propio de cada empresa vive en `config/`.

> **Modo por defecto: solo stock físico** (`controlValores: false`). En ese
> modo no existen precios ni costos: el stock entra por **Ingreso**
> (producto + cantidad + origen) y sale por **Salida** (cantidad + sector que
> recibe + persona). Compras, costo promedio y gasto (4.4 y partes de 4.6)
> solo aplican con `controlValores: true`.

## 4. Módulos de la aplicación

### 4.1 Insumos
- Catálogo de insumos, organizados por **Categorías**.
- Cada insumo tiene cantidad en stock y costo promedio ponderado (se recalcula en cada compra).

### 4.2 Depósitos y Sectores
- **Depósitos**: ubicaciones físicas donde se guarda stock.
- **Sectores**: áreas de consumo/destino del gasto (para reportes de "gasto por sector").

### 4.3 Proveedores
- Catálogo simple de proveedores para asociar a las compras.

### 4.4 Compras
- Registro de **Facturas de Compra**: cabecera + detalle de líneas (cada línea es un insumo, cantidad, costo).
- Al confirmar, se actualiza stock y costo promedio ponderado de cada insumo **dentro de una transacción Firestore** (atomicidad).
- Las facturas son **inmutables** (no se editan ni se borran — regla de Firestore `allow update, delete: if false`). Una corrección se hace con un movimiento de ajuste inverso.

### 4.5 Movimientos (Salidas y entradas manuales)
- **Entradas manuales** (opcional por empresa, `movimientos.entradaManual`): ingreso de stock sin factura, con costo unitario opcional. Cabecera en `entradas` + un movimiento por línea. Se activa sola cuando el módulo Compras está apagado.
- Registro de salidas de stock (consumo), con solicitante, sector destino y detalle de ítems.
- Mismo patrón cabecera + detalle que Compras.
- También inmutables; se pueden **anular** (genera un movimiento inverso, nunca se edita el original). La UI bloquea anular dos veces el mismo movimiento (badge "Anulado").

### 4.6 Reportes
- **Stock actual**: cantidades y costos vigentes por insumo.
- **Historial**: todos los movimientos, con filtros por columna estilo Excel.
- **Gasto por sector**: total consumido por sector, para análisis de costos.

### 4.7 Toma de Inventario / Ajuste de Inventario
- **Toma de Inventario**: planilla imprimible (PDF) para contar stock físico por depósito.
- **Ajuste de Inventario**: carga de los conteos reales; genera automáticamente los movimientos de ajuste (diferencia entre sistema y conteo físico). Incluye:
  - **Conteo completo**: carga de todos los insumos de un depósito.
  - **Ajuste rápido**: corrección puntual de un solo insumo.
- Los ajustes quedan registrados como movimientos inmutables, trazables en el historial.

### 4.8 Activos (módulo de bienes físicos)
- Catálogos dinámicos de ubicación: **Tipos de activo, Pisos, Racks, Filas, Columnas** (se crean antes de poder asignarlos a un activo, evita errores de tipeo).
- **Alta de Activo**: nombre, tipo, cantidad (puede ser un grupo, ej. "3 sillas"), foto (comprimida y guardada como base64 en el documento), ubicación jerárquica (Piso × Rack × Fila × Columna), fecha de ingreso, descripción, y **costo** (guardado aparte, ver 4.8.1).
- Cada activo tiene un **código secuencial** (`ACT-00001`, `ACT-00002`, ...) generado con un contador atómico en Firestore.
- **Código QR**: se genera automáticamente por activo y apunta a `activo.html?id=<id>` (página pública).
- **Ficha pública (`activo.html`)**: sin login, cualquiera que escanea el QR ve nombre, código, tipo, cantidad, estado, fecha de ingreso, ubicación completa, foto y descripción. Pensada como PWA instalable (ícono + manifest) para que el personal la tenga como app rápida en el celular.
- **Exportación PDF**:
  - Ficha individual de un activo (con foto a proporción correcta, no deformada).
  - Plancha de códigos QR para imprimir y pegar en los activos.

#### 4.8.1 Separación del costo (dato sensible)
La colección `activos` es de **lectura pública** (necesaria para que el QR funcione sin login), por lo que el costo/valor del activo **no se guarda ahí**. Se guarda en una colección separada, `activosCosto`, con reglas de lectura restringidas a roles autorizados. Al editar un activo, la app hace un fetch adicional a `activosCosto/{id}` para precargar el campo costo en el formulario.

### 4.9 Usuarios
- Alta, edición y desactivación de usuarios del sistema.
- Alta de usuario nuevo usa una instancia secundaria de Firebase Auth (`secondaryAuth`) para no cerrar la sesión del Admin que está creando la cuenta.
- Desactivar (no eliminar) es el flujo recomendado para dar de baja a alguien — eliminar requiere borrar también la cuenta de Firebase Authentication por separado (son dos sistemas distintos: el doc en Firestore y la cuenta de Auth).

### 4.10 Configuración
- Datos generales de la empresa (nombre, logo) usados en PDFs y encabezados.

## 5. Roles y permisos

Los roles se definen en `permissions.js` (`ROLES`, `ROLE_LABELS`) y se usan solo para mostrar/ocultar opciones en la UI. La seguridad real está en `firestore.rules`, que valida el rol contra el documento `usuarios/{uid}` en cada operación de lectura/escritura.

Roles existentes: Admin, Supervisor, Encargado (ver `permissions.js` para el detalle exacto de qué puede hacer cada uno — incluye permisos granulares como `gestionarActivos`, `eliminarActivos`, `gestionarCatalogosActivos`, `imprimirTomaInventario`, `ajustarInventario`).

Los usuarios además tienen **depósitos asignados**: un Encargado típicamente solo puede operar sobre los depósitos que tiene asignados (`depositosAsignados` en las rules).

## 6. Modelo de datos (colecciones principales de Firestore)

| Colección | Qué guarda | Mutabilidad |
|---|---|---|
| `usuarios` | Perfil de usuario (rol, depósitos asignados, activo/inactivo) | Editable |
| `insumos` | Catálogo de artículos (nombre, categoría, unidad, mínimo, `fotoMini`) | Editable |
| `insumosFoto` | Foto grande de cada artículo (mismo ID), se carga solo al verla | Editable |
| `categorias` | Categorías de insumos | Editable |
| `depositos` | Depósitos/almacenes | Editable |
| `sectores` | Sectores de consumo | Editable |
| `proveedores` | Proveedores | Editable |
| `facturasCompra` | Cabecera de compra + detalle embebido | **Inmutable** |
| `salidas` | Cabecera de salida + detalle embebido | **Inmutable** |
| `ajustesInventario` | Cabecera de ajuste de inventario + detalle | **Inmutable** |
| `entradas` | Cabecera de entrada manual + detalle (si la empresa la usa) | **Inmutable** |
| `movimientos` | Líneas individuales de todo movimiento de stock (compra, salida, ajuste, anulación) | **Inmutable** |
| `contadores` | Contadores atómicos (`movimientos`, `activos`) para IDs/códigos secuenciales | Interno |
| `configuracion` | `empresa`: nombre y logo cargados por el Admin — **lectura pública** | Editable (Admin) |
| `activos` | Bienes físicos (datos no sensibles) — **lectura pública** | Editable |
| `activosCosto` | Costo/valor de cada activo — lectura restringida | Editable |
| `tiposActivo`, `pisos`, `racks`, `filas`, `columnas` | Catálogos de ubicación/clasificación de activos | Editable |

Patrón **cabecera + detalle**: operaciones agrupadas (Compras, Salidas, Ajustes) generan un documento de cabecera con un array `detalle` embebido, **y además** un documento por cada línea en `movimientos` (para que los reportes de historial puedan filtrar/listar por línea individual sin tener que desanidar arrays).

## 7. Despliegue de una empresa nueva

Ver `NUEVA-EMPRESA.md` (paso a paso y checklist).

## 8. Scripts de mantenimiento (`scripts/`)

Se pegan en la consola del navegador (F12) estando logueado como Admin en la
app **de la empresa correspondiente** — reutilizan los globals ya cargados
(`db`, `auth`, `CONFIG`, `L`, `registrarMovimiento`). No se despliegan con la app.

- `cargar-datos-base.js`: depósitos, sectores, proveedores, categorías y catálogos de activos (no duplica).
- `cargar-stock-inicial.js`: insumos + stock existente como entradas iniciales.
- `reset-datos-operativos.js`: vacía catálogos y stock para arrancar de cero (pide escribir el ID de la empresa).
- `reset-insumos-y-stock.js`: borra solo insumos y stock.

Las colecciones inmutables (`movimientos`, `facturasCompra`, `salidas`, `entradas`, `ajustesInventario`) no se pueden borrar por script ni como Admin — se vacían con "Delete collection" en Firebase Console.

## 9. Versión actual

- `APP_VERSION` en `js/app.js`: **2.2.0** (artículos con foto; "Artículo" y "Origen" como nombres por defecto). Ver `VERSIONADO.md`.
- Historial completo: `CHANGELOG.md`.

## 10. Aprendizajes y decisiones de diseño clave

(Para el detalle completo del patrón técnico reutilizable, ver `ARQUITECTURA.md`.)

- Todo lo que es un registro transaccional (compra, salida, ajuste) es **inmutable por diseño** — las correcciones son siempre movimientos inversos, nunca ediciones. Esto preserva la trazabilidad contable/de auditoría.
- Los contadores secuenciales (para IDs humanamente legibles) se manejan con transacciones Firestore sobre un documento contador, para evitar colisiones con escrituras concurrentes.
- Cualquier colección de lectura pública (como `activos`, necesaria para el QR) debe auditarse para que no contenga datos sensibles — de ahí la separación `activos` / `activosCosto`.
- `config/empresa.config.js` + `js/config-loader.js` son compartidos entre `index.html` (app completa) y `activo.html` (página pública). Cualquier página nueva debe cargar los mismos SDKs y en el mismo orden que la app principal, aunque no vaya a usar login.
- La ficha pública escapa todo lo que viene de Firestore antes de insertarlo en el HTML (cualquiera puede abrirla, y cualquiera con permiso de edición puede escribir el nombre o la descripción de un activo).
