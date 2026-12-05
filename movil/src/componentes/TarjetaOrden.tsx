import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { OrdenConComprador } from '../tipos.ts';
import { colores, comun, dinero, horaCorta } from '../tema.ts';

interface Props {
  orden: OrdenConComprador;
  primera: boolean;
  onPress: () => void;
}

export function TarjetaOrden({ orden, primera, onPress }: Props) {
  function tocar() {
    Haptics.selectionAsync();
    onPress();
  }

  return (
    <Pressable
      onPress={tocar}
      style={[estilos.tarjeta, primera && estilos.primera]}
      accessibilityRole="button"
      accessibilityLabel={`Pedido ${orden.id}`}
    >
      <View style={estilos.renglon}>
        <Text style={[comun.etiqueta, estilos.negrita]}>PEDIDO {orden.id}</Text>
        <Text style={comun.etiquetaSuave}>{horaCorta(orden.fecha)}</Text>
      </View>
      <View style={estilos.renglon}>
        <Text style={estilos.texto}>{orden.comprador?.nombre ?? 'Cliente'}</Text>
        <Text style={estilos.texto}>{dinero(orden.total)}</Text>
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { paddingVertical: 18, gap: 10, borderTopWidth: 1, borderColor: colores.borde },
  primera: { borderColor: colores.texto },
  renglon: { flexDirection: 'row', justifyContent: 'space-between' },
  negrita: { fontWeight: '500' },
  texto: { fontSize: 13, color: colores.texto },
});
