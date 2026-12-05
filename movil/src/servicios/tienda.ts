import { api, type Sobre } from './api.ts';
import type {
  DetalleProducto,
  Envio,
  Orden,
  OrdenConComprador,
  OrdenDetalle,
  Sesion,
  Variante,
} from '../tipos.ts';

export async function iniciarSesion(correo: string, contrasenia: string): Promise<Sesion> {
  const respuesta = await api.post<Sobre<Sesion>>('/auth/sesion', { correo, contrasenia });
  return respuesta.data.datos;
}

export async function traerOrdenesPorSurtir(): Promise<OrdenConComprador[]> {
  const respuesta = await api.get<Sobre<OrdenConComprador[]>>('/ordenes', {
    params: { estado: 'PROCESANDO' },
  });
  return respuesta.data.datos;
}

export async function traerOrden(id: number): Promise<OrdenDetalle> {
  const respuesta = await api.get<Sobre<OrdenDetalle>>(`/ordenes/${id}`);
  return respuesta.data.datos;
}

export async function traerVariantes(): Promise<Variante[]> {
  const respuesta = await api.get<Sobre<Variante[]>>('/variantes');
  return respuesta.data.datos;
}

export async function traerProducto(id: number): Promise<DetalleProducto> {
  const respuesta = await api.get<Sobre<DetalleProducto>>(`/admin/productos/${id}`);
  return respuesta.data.datos;
}

export async function registrarEnvio(
  ordenId: number,
  nombrePaqueteria: string,
  numeroGuia: string,
): Promise<Envio> {
  const respuesta = await api.put<Sobre<Envio>>(`/ordenes/${ordenId}/envio`, {
    nombrePaqueteria,
    numeroGuia,
  });
  return respuesta.data.datos;
}

export async function marcarEnviada(ordenId: number): Promise<Orden> {
  const respuesta = await api.patch<Sobre<Orden>>(`/ordenes/${ordenId}`, { estado: 'ENVIADO' });
  return respuesta.data.datos;
}
