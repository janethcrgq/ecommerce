import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, type BarcodeType } from 'expo-camera';
import { colores, comun } from '../tema.ts';

export type Aviso =
  | { tipo: 'bien'; titulo: string }
  | { tipo: 'mal'; titulo: string; mensaje: string };

interface Props {
  visible: boolean;
  titulo: string;
  indicacion: string;
  tipos: BarcodeType[];
  aviso: Aviso | null;
  onLeido: (texto: string) => void;
  onSeguir: () => void;
  onCerrar: () => void;
  onError: (mensaje: string) => void;
}

export function Escaner({ visible, titulo, indicacion, tipos, aviso, onLeido, onSeguir, onCerrar, onError }: Props) {
  const [linterna, setLinterna] = useState(false);

  const ultimo = useRef({ texto: '', hora: 0 });

  useEffect(() => {
    if (aviso?.tipo !== 'bien') return;
    const espera = setTimeout(onSeguir, 1200);
    return () => clearTimeout(espera);
  }, [aviso, onSeguir]);

  function leer(texto: string) {
    const ahora = Date.now();
    const repetido = texto === ultimo.current.texto && ahora - ultimo.current.hora < 2500;
    if (repetido) return;

    ultimo.current = { texto, hora: ahora };
    onLeido(texto);
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCerrar}>
      <SafeAreaProvider>
        <View style={estilos.fondo}>
          {visible && (
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={linterna}
              barcodeScannerSettings={{ barcodeTypes: tipos }}
              onBarcodeScanned={aviso ? undefined : (resultado) => leer(resultado.data)}
              onMountError={() => onError('La cámara no se pudo abrir en este aparato.')}
            />
          )}

          <SafeAreaView style={estilos.capa} edges={['top', 'bottom']}>
            <View style={estilos.barra}>
              <Pressable onPress={onCerrar} style={estilos.botonBarra} accessibilityRole="button">
                <Text style={estilos.textoBarra}>CERRAR</Text>
              </Pressable>
              <Text style={estilos.textoBarra}>{titulo}</Text>
              <Pressable onPress={() => setLinterna(!linterna)} style={estilos.botonBarra} accessibilityRole="button">
                <Text style={estilos.textoBarra}>{linterna ? 'APAGAR' : 'LINTERNA'}</Text>
              </Pressable>
            </View>

            <View style={estilos.centro}>
              <View style={estilos.marco}>
                <View style={[estilos.esquina, estilos.arribaIzq]} />
                <View style={[estilos.esquina, estilos.arribaDer]} />
                <View style={[estilos.esquina, estilos.abajoIzq]} />
                <View style={[estilos.esquina, estilos.abajoDer]} />
              </View>
              <Text style={estilos.textoBarra}>{indicacion}</Text>
            </View>

            {aviso?.tipo === 'bien' && (
              <View style={estilos.hoja}>
                <Text style={comun.etiqueta}>✓  {aviso.titulo}</Text>
              </View>
            )}
            {aviso?.tipo === 'mal' && (
              <View style={estilos.hoja}>
                <Text style={[comun.etiqueta, estilos.textoError]}>{aviso.titulo}</Text>
                <Text style={comun.cuerpo}>{aviso.mensaje}</Text>
                <Pressable onPress={onSeguir} style={comun.boton} accessibilityRole="button">
                  <Text style={comun.botonTexto}>ESCANEAR OTRA</Text>
                </Pressable>
              </View>
            )}
          </SafeAreaView>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

const MARCO = 250;
const ESQUINA = 28;

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#111' },
  capa: { flex: 1, justifyContent: 'space-between' },
  barra: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  botonBarra: { minHeight: 44, justifyContent: 'center' },
  textoBarra: { color: '#fff', fontSize: 11, letterSpacing: 1 },
  centro: { alignItems: 'center', gap: 22 },
  marco: { width: MARCO, height: MARCO },
  esquina: { position: 'absolute', width: ESQUINA, height: ESQUINA, borderColor: '#fff' },
  arribaIzq: { left: 0, top: 0, borderLeftWidth: 1.5, borderTopWidth: 1.5 },
  arribaDer: { right: 0, top: 0, borderRightWidth: 1.5, borderTopWidth: 1.5 },
  abajoIzq: { left: 0, bottom: 0, borderLeftWidth: 1.5, borderBottomWidth: 1.5 },
  abajoDer: { right: 0, bottom: 0, borderRightWidth: 1.5, borderBottomWidth: 1.5 },
  hoja: { backgroundColor: colores.fondo, padding: 20, gap: 14 },
  textoError: { color: colores.error, fontWeight: '500' },
});
