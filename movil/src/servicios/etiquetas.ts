const PREFIJO = 'TIENDA-VAR-';

export function leerEtiqueta(texto: string): number | null {
  const limpio = texto.trim().toUpperCase();
  if (!limpio.startsWith(PREFIJO)) return null;

  const id = Number(limpio.slice(PREFIJO.length));
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function textoDeEtiqueta(varianteId: number): string {
  return `${PREFIJO}${varianteId}`;
}
