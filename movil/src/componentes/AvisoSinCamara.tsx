import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { EstadoCamara } from '../hooks/useCamara.ts';
import { colores, comun } from '../tema.ts';

interface Props {
  estado: EstadoCamara;
  otraForma: string;
  onPedirPermiso: () => void;
  onAbrirAjustes: () => void;
}

export function AvisoSinCamara({ estado, otraForma, onPedirPermiso, onAbrirAjustes }: Props) {
  if (estado.tipo === 'lista' || estado.tipo === 'buscando' || estado.tipo === 'sin-preguntar') return null;

  return (
    <View style={estilos.caja} accessibilityRole="alert">
      <Text style={comun.etiqueta}>SIN ACCESO A LA CÁMARA</Text>

      <Text style={comun.cuerpo}>
        {estado.tipo === 'sin-permiso' && 'No diste permiso para usar la cámara, así que no se pueden escanear las etiquetas. '}
        {estado.tipo === 'error' && `${estado.mensaje} `}
        {otraForma}
      </Text>

      {estado.tipo === 'sin-permiso' && estado.puedePreguntar && (
        <Pressable onPress={onPedirPermiso} style={estilos.botonBorde} accessibilityRole="button">
          <Text style={comun.etiqueta}>DAR PERMISO</Text>
        </Pressable>
      )}
      {estado.tipo === 'sin-permiso' && !estado.puedePreguntar && (
        <Pressable onPress={onAbrirAjustes} style={estilos.botonBorde} accessibilityRole="button">
          <Text style={comun.etiqueta}>ABRIR AJUSTES</Text>
        </Pressable>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: colores.texto, paddingVertical: 16, gap: 10 },
  botonBorde: { alignSelf: 'flex-start', height: 44, paddingHorizontal: 28, borderWidth: 1, borderColor: colores.texto, justifyContent: 'center' },
});
