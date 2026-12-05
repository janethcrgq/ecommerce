import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useOrdenes } from '../hooks/useOrdenes.ts';
import { TarjetaOrden } from '../componentes/TarjetaOrden.tsx';
import { colores, comun } from '../tema.ts';

interface Props {
  correo: string;
  onAbrir: (ordenId: number) => void;
  onSalir: () => void;
}

export function PantallaPedidos({ correo, onAbrir, onSalir }: Props) {
  const { ordenes, cargando, error, reintentar } = useOrdenes();

  return (
    <View style={estilos.pantalla}>
      <View style={estilos.encabezado}>
        <View style={estilos.renglon}>
          <Text style={estilos.logo}>TIENDA{'\n'}EN LÍNEA</Text>
          <Pressable onPress={onSalir} style={comun.enlace} accessibilityRole="button">
            <Text style={comun.etiqueta}>SALIR</Text>
          </Pressable>
        </View>
        <Text style={[comun.etiqueta, estilos.pestana]}>
          POR SURTIR{cargando ? '' : ` (${ordenes.length})`}
        </Text>
      </View>

      {cargando && ordenes.length === 0 ? (
        <ActivityIndicator size="large" color={colores.texto} style={{ marginTop: 40 }} />
      ) : error ? (
        <View style={estilos.centro}>
          <Text style={[comun.cuerpo, estilos.error]}>{error}</Text>
          <Pressable onPress={reintentar} style={[comun.boton, estilos.botonAncho]} accessibilityRole="button">
            <Text style={comun.botonTexto}>REINTENTAR</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={ordenes}
          keyExtractor={(o) => String(o.id)}
          contentContainerStyle={estilos.lista}
          refreshing={cargando}
          onRefresh={reintentar}
          renderItem={({ item, index }) => (
            <TarjetaOrden orden={item} primera={index === 0} onPress={() => onAbrir(item.id)} />
          )}
          ListEmptyComponent={
            <View style={estilos.vacio}>
              <Text style={comun.etiqueta}>NO HAY PEDIDOS POR SURTIR</Text>
              <Text style={comun.cuerpo}>
                Aquí salen los pedidos pagados que el panel pasó a PROCESANDO. Jala hacia abajo para actualizar.
              </Text>
            </View>
          }
        />
      )}

      <Text style={[comun.etiquetaSuave, estilos.pie]}>{correo.toUpperCase()}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  encabezado: { paddingHorizontal: 20, paddingTop: 8, gap: 22 },
  renglon: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  logo: { fontFamily: 'serif', fontSize: 28, lineHeight: 28, color: colores.texto },
  pestana: { alignSelf: 'flex-start', borderBottomWidth: 1, borderColor: colores.texto, paddingBottom: 2 },
  lista: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 20, flexGrow: 1 },
  centro: { padding: 20, gap: 14 },
  error: { color: colores.error },
  botonAncho: { alignSelf: 'stretch' },
  vacio: { borderTopWidth: 1, borderColor: colores.texto, paddingTop: 18, gap: 10 },
  pie: { paddingHorizontal: 20, paddingVertical: 12 },
});
