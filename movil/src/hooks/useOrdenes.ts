import { useEffect, useState } from 'react';
import { traerOrdenesPorSurtir } from '../servicios/tienda.ts';
import { mensajeDeError } from '../servicios/api.ts';
import type { OrdenConComprador } from '../tipos.ts';

export function useOrdenes() {
  const [ordenes, setOrdenes] = useState<OrdenConComprador[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;

    traerOrdenesPorSurtir()
      .then((lista) => {
        const ordenadas = [...lista].sort((a, b) => a.fecha.localeCompare(b.fecha));
        if (vigente) setOrdenes(ordenadas);
      })
      .catch((e) => {
        if (vigente) setError(mensajeDeError(e, 'No se pudieron traer los pedidos.'));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => { vigente = false; };
  }, [intento]);

  function reintentar() {
    setCargando(true);
    setError(null);
    setIntento((n) => n + 1);
  }

  return { ordenes, cargando, error, reintentar };
}
