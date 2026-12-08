# Restaurante · Pedidos (frontend)

Aplicación web para el servicio de un restaurante: los meseros abren pedidos por mesa, la cocina ve los pedidos pendientes y caja cobra la cuenta con propina y división entre comensales.

Es el frontend de [restaurante-pedidos-api](https://github.com/SergioCuervodevelop/restaurante-pedidos-api) (Spring Boot + PostgreSQL).

![Pedido de una mesa](docs/screenshots/pedido.jpg)

## Funcionalidades

| Pantalla | Ruta | Qué hace |
|---|---|---|
| Mesas | `/mesas` | Estado de cada mesa (libre / ocupada). Clic para ir a su pedido. |
| Pedido | `/mesas/:numero` | Abrir pedido, agregar productos con notas, enviar a cocina, cancelar, calcular la cuenta y cobrar. |
| Cocina | `/cocina` | Pedidos enviados a cocina, ordenados por hora. Se actualiza cada 10 segundos. |
| Carta | `/carta` | Crear productos y activar/desactivar su disponibilidad. |

Ciclo de un pedido: **Abierto → En cocina → Servido → Pagado** (o Cancelado mientras está abierto). Las reglas las valida la API; el frontend muestra sus mensajes de error.

| Cocina | Cuenta dividida entre 3 |
|---|---|
| ![Cocina](docs/screenshots/cocina.jpg) | ![Cuenta](docs/screenshots/cuenta.jpg) |

| Mesas | Carta |
|---|---|
| ![Mesas](docs/screenshots/mesas.jpg) | ![Carta](docs/screenshots/carta.jpg) |

## Tecnologías

- **Angular 21** con componentes *standalone*, sin `NgModule`.
- **Signals** para el estado de cada pantalla (`signal`, `computed`) y detección de cambios *zoneless*.
- **Rutas con carga diferida** (`loadComponent`) y parámetros de ruta como `input()` (`withComponentInputBinding`).
- **HttpClient** con `withFetch()`, **RxJS** para el refresco periódico de cocina (`timer` + `switchMap`).
- **Formularios reactivos** con validaciones en la carta.
- **Pipe propio** `cop` para mostrar pesos colombianos (`Intl.NumberFormat('es-CO')`).
- **Vitest** para las pruebas unitarias.
- **Docker + Nginx** para servir la aplicación compilada y hacer de proxy hacia la API.

## Estructura

```
src/app
├── core/                 # Lo que usa toda la aplicación
│   ├── models.ts         # Tipos que devuelve la API (Order, Bill, MenuItem...)
│   ├── restaurant-api.ts # Único servicio que habla con el backend
│   └── error-message.ts  # Convierte errores HTTP en mensajes para el usuario
├── shared/
│   └── cop-pipe.ts       # Formato de moneda COP
├── features/             # Una carpeta por pantalla
│   ├── tables/
│   ├── order/
│   ├── kitchen/
│   └── menu/
├── app.routes.ts
└── app.config.ts
```

Decisiones principales:

- **Un solo servicio para la API** (`RestaurantApi`): los componentes no conocen las URLs, solo llaman métodos con tipos.
- **El total lo calcula el backend**: la pantalla pide la vista previa de la cuenta (`/bill`) cada vez que cambia la propina o el número de personas, así no se duplica la lógica del dinero.
- **Errores con un único formato**: la API responde `ProblemDetail` (RFC 9457) y `errorMessage()` toma su `detail`; si no hay conexión muestra un mensaje propio.
- **Misma URL relativa (`/api`) en todos los entornos**: en desarrollo la redirige el proxy de Angular y en Docker la redirige Nginx. No hace falta CORS ni recompilar por entorno.

## Ejecutar

### Opción 1: todo con Docker (recomendado)

Levanta PostgreSQL, la API (se construye desde su repositorio de GitHub) y el frontend:

```bash
docker compose up --build
```

Abrir http://localhost:4200. La carta y las mesas vienen precargadas por las migraciones de la API.

### Opción 2: desarrollo local

Requiere Node 20.19+ y la API corriendo en `http://localhost:8080` (ver su README).

```bash
npm install
npm start
```

Abrir http://localhost:4200. El archivo `proxy.conf.json` envía las peticiones `/api` a la API.

## Pruebas

```bash
npm test -- --watch=false
```

Se prueban el servicio HTTP (con `HttpTestingController`), el pipe de moneda, el manejo de errores y las pantallas de mesas y pedido (con la API simulada).

## Ramas

- `main`: versiones estables, etiquetadas (`v1.0.0`).
- `develop`: integración.
- `feature/*`: una rama por funcionalidad, unida a `develop` con `--no-ff`.
