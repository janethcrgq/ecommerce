import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useOrden } from '../hooks/useOrden.ts';
import { useCamara } from '../hooks/useCamara.ts';
import { Escaner, type Aviso } from '../componentes/Escaner.tsx';
import { AvisoSinCamara } from '../componentes/AvisoSinCamara.tsx';
import { RenglonPrenda } from '../componentes/RenglonPrenda.tsx';
import { Regresar } from '../componentes/Regresar.tsx';
import { leerEtiqueta } from '../servicios/etiquetas.ts';
import { traerProducto } from '../servicios/tienda.ts';
import type { DetalleOrden, OrdenDetalle } from '../tipos.ts';
import { colores, comun, nombreColor, tallaYColor } from '../tema.ts';

interface Props {
  ordenId: number;
  revisadas: Record<number, number>;
  onRevisar: (detalleId: number) => void;
  onVolver: () => void;
  onContinuar: (orden: OrdenDetalle) => void;
}

export function PantallaSurtir({ ordenId, revisadas, onRevisar, onVolver, onContinuar }: Props) {
  const { orden, variantes, cargando, error, reintentar } = useOrden(ordenId);
  const camara = useCamara();
  const [escaneando, setEscaneando] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [manual, setManual] = useState(false);

  const detalles = orden?.detalles ?? [];
  const total = detalles.reduce((suma, d) => suma + d.cantidad, 0);
  const listas = detalles.reduce((suma, d) => suma + Math.min(revisadas[d.id] ?? 0, d.cantidad), 0);
  const completo = total > 0 && listas === total;

  const sinCamara = camara.estado.tipo === 'sin-permiso' || camara.estado.tipo === 'error';
  const aMano = manual || sinCamara;

  async function abrirEscaner() {
    if (camara.estado.tipo === 'lista') {
      setEscaneando(true);
      return;
    }
    const permitido = await camara.pedirPermiso();
    if (permitido) setEscaneando(true);
  }

  function vibrarBien() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }

  function vibrarMal() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  }

  function pendiente(d: DetalleOrden): boolean {
    return (revisadas[d.id] ?? 0) < d.cantidad;
  }

  async function leido(texto: string) {
    const varianteId = leerEtiqueta(texto);
    if (varianteId === null) {
      vibrarMal();
      setAviso({ tipo: 'mal', titulo: 'ETIQUETA DESCONOCIDA', mensaje: 'Ese código no es una etiqueta de la tienda.' });
      return;
    }

    const correcta = detalles.find((d) => d.varianteId === varianteId && pendiente(d));
    if (correcta) {
      vibrarBien();
      onRevisar(correcta.id);
      const van = (revisadas[correcta.id] ?? 0) + 1;
      setAviso({ tipo: 'bien', titulo: `${correcta.nombre.toUpperCase()} · ${van}/${correcta.cantidad}` });
      return;
    }

    const yaCompleta = detalles.find((d) => d.varianteId === varianteId);
    if (yaCompleta) {
      vibrarMal();
      setAviso({
        tipo: 'mal',
        titulo: 'YA ESTÁ COMPLETA',
        mensaje: `El pedido lleva ${yaCompleta.cantidad} pieza(s) de ${yaCompleta.nombre} y ya están revisadas. No la metas a la caja.`,
      });
      return;
    }

    vibrarMal();
    const variante = variantes.find((v) => v.id === varianteId);
    if (!variante) {
      setAviso({ tipo: 'mal', titulo: 'PRENDA EQUIVOCADA', mensaje: 'Esa prenda no está en el inventario de la tienda.' });
      return;
    }

    const mismoProducto = detalles.find((d) => d.productoId === variante.productoId && pendiente(d));
    if (mismoProducto) {
      const diferencias: string[] = [];
      if (variante.talla !== mismoProducto.talla) diferencias.push(`talla ${mismoProducto.talla}`);
      if (variante.color !== mismoProducto.color) diferencias.push(`color ${nombreColor(mismoProducto.color)}`);
      setAviso({
        tipo: 'mal',
        titulo: 'PRENDA EQUIVOCADA',
        mensaje: `Escaneaste ${mismoProducto.nombre}, ${tallaYColor(variante.talla, variante.color)}. El pedido pide ${diferencias.join(' y ')}.`,
      });
      return;
    }

    let nombre = 'Esa prenda';
    try {
      const producto = await traerProducto(variante.productoId);
      nombre = producto.producto.nombre;
    } catch {
    }
    setAviso({
      tipo: 'mal',
      titulo: 'PRENDA EQUIVOCADA',
      mensaje: `${nombre} (${tallaYColor(variante.talla, variante.color)}) no va en este pedido.`,
    });
  }

  const seguir = useCallback(() => {
    setAviso(null);
  }, []);

  const seguirOCerrar = useCallback(() => {
    setAviso(null);
    if (completo) setEscaneando(false);
  }, [completo]);

  function marcarAMano(d: DetalleOrden) {
    Haptics.selectionAsync().catch(() => {});
    onRevisar(d.id);
  }

  if (cargando) {
    return <ActivityIndicator size="large" color={colores.texto} style={{ marginTop: 60 }} />;
  }

  if (error || !orden) {
    return (
      <View style={estilos.pantalla}>
        <Regresar texto="PEDIDOS" onPress={onVolver} />
        <View style={estilos.contenido}>
          <Text style={[comun.cuerpo, estilos.error]}>{error ?? 'No se encontró el pedido.'}</Text>
          <Pressable onPress={reintentar} style={comun.boton} accessibilityRole="button">
            <Text style={comun.botonTexto}>REINTENTAR</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const direccion = orden.direccion ? `${orden.direccion.ciudad}, ${orden.direccion.estado}` : '';

  return (
    <View style={estilos.pantalla}>
      <Regresar texto="PEDIDOS" onPress={onVolver} />

      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.renglon}>
          <Text style={comun.titulo}>PEDIDO {orden.orden.id}</Text>
          <Text style={comun.etiqueta}>{listas}/{total}</Text>
        </View>

        <View style={estilos.barra}>
          <View style={[estilos.avance, { width: `${total ? (listas / total) * 100 : 0}%` }]} />
        </View>
        <Text style={comun.etiquetaSuave}>
          {orden.comprador?.nombre ?? 'Cliente'}{direccion ? ` · ${direccion}` : ''}
        </Text>

        <AvisoSinCamara
          estado={camara.estado}
          otraForma="Toca cada prenda para marcarla después de revisar su etiqueta a mano."
          onPedirPermiso={camara.pedirPermiso}
          onAbrirAjustes={camara.abrirAjustes}
        />

        {orden.envio && (
          <Text style={comun.cuerpo}>
            Este pedido ya tiene guía ({orden.envio.nombrePaqueteria} {orden.envio.numeroGuia}). Sólo falta marcarlo como enviado.
          </Text>
        )}

        <View>
          {detalles.map((d) => (
            <RenglonPrenda
              key={d.id}
              detalle={d}
              revisadas={revisadas[d.id] ?? 0}
              aMano={aMano}
              onMarcar={() => marcarAMano(d)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={estilos.pie}>
        {completo ? (
          <Pressable onPress={() => onContinuar(orden)} style={comun.boton} accessibilityRole="button">
            <Text style={comun.botonTexto}>CONTINUAR AL ENVÍO</Text>
          </Pressable>
        ) : (
          <>
            {!sinCamara && (
              <Pressable onPress={abrirEscaner} style={comun.boton} accessibilityRole="button">
                <Text style={comun.botonTexto}>ESCANEAR PRENDA</Text>
              </Pressable>
            )}
            {!sinCamara && (
              <Pressable onPress={() => setManual(!manual)} style={comun.enlace} accessibilityRole="button">
                <Text style={comun.enlaceTexto}>{manual ? 'OCULTAR MARCAR A MANO' : 'MARCAR A MANO'}</Text>
              </Pressable>
            )}
          </>
        )}
      </View>

      <Escaner
        visible={escaneando}
        titulo={`PEDIDO ${orden.orden.id} · ${listas}/${total}`}
        indicacion="APUNTA A LA ETIQUETA"
        tipos={['qr']}
        aviso={aviso}
        onLeido={leido}
        onSeguir={aviso?.tipo === 'bien' ? seguirOCerrar : seguir}
        onCerrar={() => {
          setAviso(null);
          setEscaneando(false);
        }}
        onError={(mensaje) => {
          setEscaneando(false);
          camara.marcarError(mensaje);
        }}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  contenido: { paddingHorizontal: 20, paddingBottom: 20, gap: 14 },
  renglon: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 },
  barra: { height: 1, backgroundColor: colores.borde },
  avance: { height: 3, marginTop: -1, backgroundColor: colores.texto },
  error: { color: colores.error },
  pie: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8, gap: 4 },
});
