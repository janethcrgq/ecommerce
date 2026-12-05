export type RolUsuario = 'CLIENTE' | 'ADMINISTRADOR';
export type Talla = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type Color = 'NEGRO' | 'BLANCO' | 'GRIS' | 'AZUL' | 'ROJO' | 'VERDE' | 'BEIGE';
export type EstadoOrden = 'PENDIENTE' | 'PROCESANDO' | 'ENVIADO' | 'ENTREGADO';

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  telefono: string;
}

export interface Sesion {
  token: string;
  usuario: Usuario;
}

export interface Orden {
  id: number;
  usuarioId: number;
  direccionId: number;
  fecha: string;
  total: number;
  estado: EstadoOrden;
}

export interface Comprador {
  id: number;
  nombre: string;
  correo: string;
  telefono: string;
}

export interface OrdenConComprador extends Orden {
  comprador: Comprador | null;
}

export interface Direccion {
  id: number;
  calle: string;
  numeroCasa: string;
  colonia: string;
  ciudad: string;
  estado: string;
  codigoPostal: string;
}

export interface DetalleOrden {
  id: number;
  ordenId: number;
  varianteId: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  productoId: number;
  nombre: string;
  imagen: string;
  talla: Talla;
  color: Color;
}

export interface Envio {
  id: number;
  ordenId: number;
  nombrePaqueteria: string;
  numeroGuia: string;
  fechaEnvio: string;
  fechaEntrega: string | null;
}

export interface OrdenDetalle {
  orden: Orden;
  comprador: Comprador | null;
  direccion: Direccion | null;
  detalles: DetalleOrden[];
  envio: Envio | null;
}

export interface Variante {
  id: number;
  productoId: number;
  talla: Talla;
  color: Color;
  stock: number;
  stockMinimo: number;
}

export interface Producto {
  id: number;
  nombre: string;
  imagen: string;
}

export interface DetalleProducto {
  producto: Producto;
  variantes: Variante[];
}
