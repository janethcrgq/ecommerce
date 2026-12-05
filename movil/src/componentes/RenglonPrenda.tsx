import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { DetalleOrden } from '../tipos.ts';
import { fotoDePrenda } from '../servicios/imagenes.ts';
import { colores, comun, tallaYColor } from '../tema.ts';

interface Props {
  detalle: DetalleOrden;
  revisadas: number;
  aMano: boolean;
  onMarcar: () => void;
}

export function RenglonPrenda({ detalle, revisadas, aMano, onMarcar }: Props) {
  const completa = revisadas >= detalle.cantidad;
  const foto = fotoDePrenda(detalle.imagen);

  return (
    <Pressable
      onPress={onMarcar}
      disabled={!aMano || completa}
      style={estilos.renglon}
      accessibilityRole={aMano ? 'button' : undefined}
      accessibilityLabel={`${detalle.nombre}, ${tallaYColor(detalle.talla, detalle.color)}, ${revisadas} de ${detalle.cantidad}`}
    >
      {foto ? (
        <Image source={foto} style={[estilos.foto, completa && estilos.apagada]} />
      ) : (
        <View style={[estilos.foto, estilos.sinFoto]} />
      )}

      <View style={estilos.cuerpo}>
        <Text style={[comun.etiqueta, completa && estilos.tachado]}>{detalle.nombre.toUpperCase()}</Text>
        <Text style={[estilos.texto, completa && estilos.gris]}>
          {tallaYColor(detalle.talla, detalle.color)} · {detalle.cantidad} ud.
        </Text>
        <Text style={[completa ? comun.etiqueta : comun.etiquetaSuave, estilos.estado]}>
          {completa ? '✓  REVISADA' : `PENDIENTE · ${revisadas}/${detalle.cantidad}`}
        </Text>
      </View>

      {aMano && <View style={[estilos.casilla, completa && estilos.casillaLlena]} />}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  renglon: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 9 },
  foto: { width: 84, height: 112 },
  sinFoto: { backgroundColor: colores.borde },
  apagada: { opacity: 0.45 },
  cuerpo: { flex: 1, gap: 6, alignSelf: 'stretch', paddingTop: 2 },
  texto: { fontSize: 12, color: colores.texto },
  gris: { color: colores.suave },
  tachado: { color: colores.suave, textDecorationLine: 'line-through' },
  estado: { marginTop: 'auto' },
  casilla: { width: 18, height: 18, borderWidth: 1, borderColor: colores.texto },
  casillaLlena: { backgroundColor: colores.texto },
});
