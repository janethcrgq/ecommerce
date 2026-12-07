<div align="center">

# Tienda en Línea

### Proyecto Final | Temas Emergentes de Aplicaciones Web

Sistema de comercio electrónico enfocado en la venta de ropa casual.

</div>

---

## Integrantes

- Luis R. Higareda
- Alejandra Garcia
- Janeth Galván
- Angel Cortez

**Profesor:** Martin Guadalupe Bernal Lugo

---

## Video de presentación

En el siguiente video se presenta el sistema completo: el portal del cliente, el panel administrativo y la app móvil del almacén, siguiendo un pedido de principio a fin.

[Ver video del proyecto en Google Drive](https://drive.google.com/drive/folders/1EbixX2iT1o-z2iji-mL3K5ur8nY7NhzV)

Video del Avance 1 (dominio y reglas de negocio): [ver en YouTube](https://youtu.be/As3NUS-Vl9o)

---

## Descripción

El proyecto consiste en el desarrollo de una tienda en línea enfocada en la venta de ropa casual.

El sistema permitirá a los clientes consultar productos, buscar dentro del catálogo, agregar artículos a un carrito y realizar compras. Por otro lado, los administradores podrán gestionar los productos, las categorías, el inventario y las órdenes realizadas.

Uno de los puntos principales del proyecto es mantener correctamente relacionado el inventario con las compras, evitando que se puedan vender más productos de los que realmente se encuentran disponibles.

---

## Objetivo

Desarrollar una aplicación web de comercio electrónico que permita administrar un catálogo de ropa y realizar el proceso de compra de productos, manteniendo organizadas las operaciones principales de clientes y administradores.

---

## Funcionalidades principales

### Cliente

- Consultar el catálogo de productos.
- Buscar productos por nombre.
- Filtrar productos por categoría y precio.
- Ver el detalle de un producto.
- Consultar la disponibilidad de stock.
- Seleccionar talla y color.
- Agregar productos al carrito.
- Modificar cantidades dentro del carrito.
- Eliminar productos del carrito.
- Consultar el subtotal de la compra.
- Realizar el proceso de checkout.
- Consultar órdenes anteriores.
- Revisar el estado actual de una orden.

### Administrador

- Registrar productos.
- Modificar información de productos.
- Activar o desactivar productos.
- Administrar categorías.
- Ajustar el inventario.
- Consultar las órdenes realizadas.
- Revisar el detalle de una orden.
- Cambiar el estado de las órdenes.
- Consultar productos con stock bajo.
- Visualizar información general de las operaciones de la tienda.

---

## Reglas principales del negocio

Entre las reglas consideradas para el funcionamiento de la tienda se encuentran:

- Un producto debe encontrarse activo para poder agregarse a una compra.
- La cantidad solicitada debe ser de al menos una unidad.
- No se puede solicitar una cantidad mayor al stock disponible.
- Si un producto ya se encuentra en el carrito, su cantidad puede incrementarse sin superar las existencias disponibles.
- No se puede confirmar una compra con un carrito vacío.
- El stock debe verificarse nuevamente antes de confirmar una orden.
- Al completar una compra se descuenta del inventario la cantidad correspondiente.
- El subtotal de un producto se calcula utilizando su precio y cantidad.
- El total de la orden corresponde a la suma de sus productos.
- Una orden nueva comienza con estado pendiente.
- Los productos inactivos no deben mostrarse como disponibles para compra.

---

## Estados de una orden

Las órdenes pueden pasar por los siguientes estados:

```text
PENDIENTE
    ↓
PROCESANDO
    ↓
ENVIADO
    ↓
ENTREGADO
```

---
## Tecnologías

| Parte | Tecnologías |
|---|---|
| Dominio y servicio | TypeScript, Node.js, NestJS, Prisma, MySQL, JWT, bcrypt, class-validator, Swagger |
| Portal del cliente | React, TypeScript, Vite, React Router, axios |
| Panel administrativo | Angular, TypeScript |
| App móvil del almacén | React Native, Expo, expo-camera, expo-haptics, axios |

---

## Estructura del proyecto

```text
ecommerce/
├── src/              servicio NestJS: dominio, reglas, API REST y acceso a datos
├── prisma/           esquema de la base de datos, migraciones y seed
├── storefront/       portal del cliente (React)
├── administracion/   panel administrativo (Angular)
└── movil/            app del almacén para surtir pedidos (React Native + Expo)
```

Las tres aplicaciones usan el mismo servicio y la misma base de datos: lo que se hace en una se ve en las otras.

---

## Requisitos previos

- Node.js 22 o más nuevo y npm
- MySQL 8 corriendo en tu computadora
- Para la app móvil: un celular con **Expo Go** (o un Android para instalar el APK) conectado a la **misma red WiFi** que la computadora
- Para generar el APK: Android Studio (SDK de Android) y Java 17 o más nuevo

---

## Cómo correr el proyecto

### 1. El servicio (backend)

1. Clonar el repositorio e instalar las dependencias:

```bash
git clone https://github.com/janethcrgq/ecommerce.git
cd ecommerce
npm install
```

2. Crear el archivo `.env` copiando el de ejemplo y poner tus datos reales (usuario y contraseña de MySQL, y una llave secreta para el JWT):

```bash
cp .env.example .env
```

| Variable | Para qué sirve |
|---|---|
| `DATABASE_*` | Datos de conexión a MySQL |
| `JWT_SECRET` | Llave con la que se firman las credenciales (inventa una larga) |
| `JWT_EXPIRES_IN` | Cuánto dura la sesión, por ejemplo `1h` |
| `PORT` | Puerto del servicio (`3001`; el portal, el panel y la app lo esperan ahí) |
| `FRONTEND_ORIGIN` | Orígenes que pueden usar el servicio desde un navegador (el portal y el panel) |
| `ALMACENAMIENTO` | `prisma` (base de datos real) o `memoria` (datos de prueba, sin base de datos) |

El archivo `.env` nunca se sube al repositorio.

3. Crear la base de datos vacía en MySQL (el nombre debe ser el mismo de `DATABASE_NAME`):

```sql
CREATE DATABASE tienda_en_linea;
```

4. Generar el cliente de Prisma, crear las tablas y cargar los datos de ejemplo:

```bash
npm run prisma:generar
npm run db:migrar
npm run db:seed
```

5. Arrancar el servicio:

```bash
npm run dev
```

El servicio queda en `http://localhost:3001` y la documentación para probar cada endpoint en `http://localhost:3001/docs`.

### Usuarios de prueba (los crea el seed)

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@tienda.mx | Admin123! |
| Cliente | cliente@tienda.mx | Cliente123! |
| Cliente | maria@tienda.mx | Cliente123! |

### Probar la seguridad en Swagger

1. En `POST /auth/sesion` inicia sesión y copia el `token` de la respuesta.
2. Pulsa el botón **Authorize** (arriba a la derecha) y pega el token.
3. Prueba `POST /productos`: sin token responde **401**, con el token del cliente **403** y con el del administrador **201**.

### Otros comandos

```bash
npm run test:dominio   # prueba las reglas del negocio sin base de datos
npm run typecheck      # revisa los tipos de TypeScript
npm run build          # compila el proyecto
```

### 2. El portal del cliente

Con el servicio prendido, en otra terminal:

```bash
cd storefront
npm install
cp .env.example .env
npm run dev
```

Abre `http://localhost:5173`. La dirección del servicio está en `storefront/.env` (`VITE_API_URL`). Más detalles en [storefront/README.md](storefront/README.md).

### 3. El panel administrativo

Con el servicio prendido, en otra terminal:

```bash
cd administracion
npm install
npm run start
```

Abre `http://localhost:4200` y entra con la cuenta de administrador. La dirección del servicio está en `administracion/src/app/api/config.ts`. Más detalles en [administracion/README.md](administracion/README.md).

### 4. La app móvil del almacén

La app es para la persona del almacén: ve los pedidos pagados (`PROCESANDO`), revisa cada prenda escaneando su etiqueta QR con la cámara, lee la guía de la paquetería y deja el pedido en `ENVIADO`. Si no se da permiso de la cámara, avisa y deja marcar las prendas y escribir la guía a mano.

**Configurar la dirección del servicio.** En el celular `localhost` es el propio celular, así que va la IP de la computadora en la red WiFi:

```bash
cd movil
npm install
cp .env.ejemplo .env
```

En `movil/.env` cambia la IP por la de tu computadora (en Mac: `ipconfig getifaddr en0`; en Windows: `ipconfig`):

```
EXPO_PUBLIC_API_URL=http://192.168.X.X:3001
```

**Correr con Expo Go:**

```bash
npx expo start
```

Escanea el código QR con la app Expo Go y entra con `admin@tienda.mx` / `Admin123!`.

**Etiquetas QR de las prendas.** Con el servicio prendido, genera una etiqueta por cada prenda (producto + talla + color) y una guía de prueba:

```bash
node etiquetas/generar.mjs http://localhost:3001
```

Abre `movil/etiquetas/etiquetas.html` en la computadora y escanéalas desde la app.

**Instalar el APK (Android).** Descarga [app-release.apk](https://github.com/janethcrgq/ecommerce/releases/download/v1.0/app-release.apk) desde [Releases](https://github.com/janethcrgq/ecommerce/releases), ábrelo en el celular y permite instalar apps de esta fuente. El APK publicado apunta a la IP con la que se compiló; para usar otra, cambia el `.env` y vuelve a generarlo.

**Generar el APK:**

```bash
cd movil
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

Queda en `movil/android/app/build/outputs/apk/release/app-release.apk`. La carpeta `android/`, el `.env` y cualquier llave de firma (`*.jks`, `*.keystore`) no se suben al repositorio.

**Evidencias en un celular real:**

| | | |
|---|---|---|
| ![Pedidos](movil/evidencias/01-pedidos.png) | ![Prenda correcta](movil/evidencias/02-prenda-correcta.png) | ![Prenda equivocada](movil/evidencias/03-prenda-equivocada.png) |
| Pedidos por surtir | Prenda correcta | Prenda equivocada |
| ![Guía](movil/evidencias/04-guia.png) | ![Enviado](movil/evidencias/05-enviado.png) | ![Sin permiso](movil/evidencias/06-sin-permiso-camara.png) |
| Guía leída con la cámara | Pedido enviado | Sin permiso de cámara |
| ![Permisos](movil/evidencias/07-androidmanifest-permisos.png) | ![Build](movil/evidencias/08-build-successful.png) | ![APK en Android](movil/evidencias/09-apk-android.jpeg) |
| Permiso `CAMERA` en el AndroidManifest | APK generado (`BUILD SUCCESSFUL`) | APK instalado en Android |

---

## Roles

| Rol | Qué puede hacer |
|---|---|
| Visitante | Ver catálogo y categorías, registrarse e iniciar sesión |
| Cliente | Lo anterior, y además carrito, direcciones, comprar, pagar y ver sus órdenes y envíos |
| Administrador | Productos, variantes, categorías, inventario, órdenes (estado, pago y envío) y dashboard |

El rol viaja dentro de la credencial (JWT) firmada. Si alguien la cambia a mano, el servicio la rechaza con 401.

---

## Respuestas del servicio

Toda respuesta correcta tiene la forma `{ "ok": true, "datos": ... }` y toda respuesta de error `{ "ok": false, "statusCode", "mensaje", "ruta", "fecha" }`.

| Código | Cuándo ocurre |
|---|---|
| 201 | Se creó algo |
| 400 | El dato que llega está mal formado |
| 401 | No hay credencial, expiró o fue alterada |
| 403 | La credencial es válida pero el rol no tiene permiso |
| 404 | No existe lo que se pidió |
| 409 | Una regla del negocio lo impide (por ejemplo stock insuficiente) |

---

## Documentación del proyecto

Antes de comenzar con la implementación se realizó la documentación general del sistema.

En ella se encuentran el análisis del dominio, las entidades, las reglas de negocio, los diagramas, la arquitectura propuesta y diferentes escenarios considerados para el funcionamiento de la tienda.

[Ver documentación completa en Google Docs](https://docs.google.com/document/d/1s9JTvyutZI3XBHyd-AjcUO9TXOKpSKf6CKpYkbBGn-8/edit?usp=sharing)

---

## Repositorio

El proyecto completo está en la rama `main`. Cada avance se trabajó en su propia rama, que se conserva como historial:

| Rama | Avance |
|---|---|
| `feat-dominio` | 1 · El dominio y la arquitectura |
| `feat-servicio` | 2 · El servicio central y la seguridad |
| `feat-storefront` | 3 · El portal del cliente |
| `feat-administracion` | 4 · El panel administrativo |
| `feat-movil` | 5 · La aplicación móvil y el cierre |

---

<div align="center">

Temas Emergentes de Aplicaciones Web

</div>
