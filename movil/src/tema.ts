import { StyleSheet } from 'react-native';
import type { Color, Talla } from './tipos.ts';

export const colores = {
  fondo: '#fff',
  texto: '#000',
  suave: '#6b6b6b',
  borde: '#e5e5e5',
  error: '#B00020',
};

export const comun = StyleSheet.create({
  etiqueta: { fontSize: 11, letterSpacing: 0.8, color: colores.texto },
  etiquetaSuave: { fontSize: 10, letterSpacing: 0.8, color: colores.suave },
  titulo: { fontSize: 22, fontWeight: '300', letterSpacing: 0.3, color: colores.texto },
  cuerpo: { fontSize: 13, lineHeight: 20, color: colores.texto },
  boton: { height: 48, backgroundColor: colores.texto, alignItems: 'center', justifyContent: 'center' },
  botonTexto: { color: '#fff', fontSize: 11, letterSpacing: 1 },
  botonDeshabilitado: { opacity: 0.35 },
  enlace: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  enlaceTexto: { fontSize: 11, letterSpacing: 0.8, color: colores.texto, textDecorationLine: 'underline' },
});

export function dinero(cantidad: number): string {
  return `${Number(cantidad).toFixed(2)} MXN`;
}

const NOMBRES_COLOR: Record<Color, string> = {
  NEGRO: 'Negro',
  BLANCO: 'Blanco',
  GRIS: 'Gris',
  AZUL: 'Azul',
  ROJO: 'Rojo',
  VERDE: 'Verde',
  BEIGE: 'Beige',
};

export function nombreColor(color: Color): string {
  return NOMBRES_COLOR[color] ?? color;
}

export function tallaYColor(talla: Talla, color: Color): string {
  return `${talla} · ${nombreColor(color)}`;
}

export function horaCorta(fecha: string): string {
  const d = new Date(fecha);
  return `${d.getDate()}/${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
