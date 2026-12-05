import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Envio, OrdenDetalle } from '../tipos.ts';
import { fotoDePrenda } from '../servicios/imagenes.ts';
import { colores, comun } from '../tema.ts';

interface Props {
  orden: OrdenDetalle;
  envio: Envio;
  onSiguiente: () => void;
}

export function PantallaListo({ orden, envio, onSiguiente }: Props) {
  const cliente = orden.comprador?.nombre ?? 'El cliente';

  return (
    <View style={estilos.pantalla}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Text style={comun.etiqueta}>PEDIDO {orden.orden.id}</Text>
        <Text style={estilos.titulo}>ENVIADO</Text>
        <Text style={comun.cuerpo}>La orden cambió a ENVIADO. {cliente} ya puede ver su número de guía en la tienda.</Text>

        <View style={estilos.fotos}>
          {orden.detalles.map((d) => {
            const foto = fotoDePrenda(d.imagen);
            return foto ? (
              <Image key={d.id} source={foto} style={estilos.foto} accessibilityLabel={d.nombre} />
            ) : (
              <View key={d.id} style={[estilos.foto, estilos.sinFoto]} />
            );
          })}
        </View>

        <View style={estilos.tabla}>
          <Dato nombre="Paquetería" valor={envio.nombrePaqueteria} />
          <Dato nombre="Guía" valor={envio.numeroGuia} />
          <Dato nombre="Prendas" valor={`${orden.detalles.length} revisada(s)`} />
        </View>
      </ScrollView>

      <View style={estilos.pie}>
        <Pressable onPress={onSiguiente} style={comun.boton} accessibilityRole="button">
          <Text style={comun.botonTexto}>SIGUIENTE PEDIDO</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Dato({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <View style={estilos.dato}>
      <Text style={estilos.nombreDato}>{nombre}</Text>
      <Text style={estilos.valorDato}>{valor}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  contenido: { paddingHorizontal: 20, paddingTop: 70, paddingBottom: 20, gap: 18 },
  titulo: { fontSize: 30, fontWeight: '300', letterSpacing: 0.3, color: colores.texto },
  fotos: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  foto: { width: 72, height: 96 },
  sinFoto: { backgroundColor: colores.borde },
  tabla: { borderTopWidth: 1, borderColor: colores.texto, marginTop: 6 },
  dato: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderColor: colores.borde },
  nombreDato: { fontSize: 12, color: colores.suave },
  valorDato: { fontSize: 12, color: colores.texto, letterSpacing: 0.5 },
  pie: { paddingHorizontal: 20, paddingVertical: 8 },
});
