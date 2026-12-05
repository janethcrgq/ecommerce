import { useEffect, useState } from 'react';
import { traerOrden, traerVariantes } from '../servicios/tienda.ts';
import { mensajeDeError } from '../servicios/api.ts';
import type { OrdenDetalle, Variante } from '../tipos.ts';

export function useOrden(id: number) {
  const [orden, setOrden] = useState<OrdenDetalle | null>(null);
  const [variantes, setVariantes] = useState<Variante[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;

    Promise.all([traerOrden(id), traerVariantes()])
      .then(([detalle, lista]) => {
        if (!vigente) return;
        setOrden(detalle);
        setVariantes(lista);
      })
      .catch((e) => {
        if (vigente) setError(mensajeDeError(e, 'No se pudo abrir el pedido.'));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => { vigente = false; };
  }, [id, intento]);

  function reintentar() {
    setCargando(true);
    setError(null);
    setIntento((n) => n + 1);
  }

  return { orden, variantes, cargando, error, reintentar };
}
