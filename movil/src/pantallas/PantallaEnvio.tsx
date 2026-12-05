import { useCallback, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { BarcodeType } from 'expo-camera';
import { useCamara } from '../hooks/useCamara.ts';
import { Escaner, type Aviso } from '../componentes/Escaner.tsx';
import { AvisoSinCamara } from '../componentes/AvisoSinCamara.tsx';
import { Regresar } from '../componentes/Regresar.tsx';
import { marcarEnviada, registrarEnvio } from '../servicios/tienda.ts';
import { mensajeDeError } from '../servicios/api.ts';
import type { Envio, OrdenDetalle } from '../tipos.ts';
import { colores, comun } from '../tema.ts';

const PAQUETERIAS = ['Estafeta', 'DHL', 'FedEx', 'Paquetexpress'];

const CODIGOS_GUIA: BarcodeType[] = ['code128', 'code39', 'code93', 'ean13', 'itf14', 'codabar', 'pdf417', 'qr', 'datamatrix'];

interface Props {
  orden: OrdenDetalle;
  onVolver: () => void;
  onEnviado: (envio: Envio) => void;
}

export function PantallaEnvio({ orden, onVolver, onEnviado }: Props) {
  const camara = useCamara();
  const [envio, setEnvio] = useState<Envio | null>(orden.envio);
  const [paqueteria, setPaqueteria] = useState(orden.envio?.nombrePaqueteria ?? PAQUETERIAS[0]);
  const [guia, setGuia] = useState(orden.envio?.numeroGuia ?? '');
  const [leidaConCamara, setLeidaConCamara] = useState(false);
  const [escaneando, setEscaneando] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sinCamara = camara.estado.tipo === 'sin-permiso' || camara.estado.tipo === 'error';

  async function abrirEscaner() {
    if (camara.estado.tipo === 'lista' || (await camara.pedirPermiso())) setEscaneando(true);
  }

  function leido(texto: string) {
    const limpia = texto.trim();
    if (!limpia || limpia.length > 100) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setAviso({ tipo: 'mal', titulo: 'NO ES UNA GUÍA', mensaje: 'Ese código no parece un número de guía. Intenta otra vez o escríbela a mano.' });
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setGuia(limpia);
    setLeidaConCamara(true);
    setAviso({ tipo: 'bien', titulo: `GUÍA ${limpia}` });
  }

  const cerrarDespuesDeLeer = useCallback(() => {
    setAviso(null);
    setEscaneando(false);
  }, []);

  const quitarAviso = useCallback(() => setAviso(null), []);

  async function confirmar() {
    if (!guia.trim()) {
      setError('Escanea o escribe el número de guía.');
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      let registrado = envio;
      if (!registrado) {
        registrado = await registrarEnvio(orden.orden.id, paqueteria, guia.trim());
        setEnvio(registrado);
      }

      await marcarEnviada(orden.orden.id);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onEnviado(registrado);
    } catch (e) {
      setError(mensajeDeError(e, 'No se pudo registrar el envío. Intenta de nuevo.'));
    } finally {
      setEnviando(false);
    }
  }

  const bloqueada = envio !== null;

  return (
    <KeyboardAvoidingView style={estilos.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Regresar texto={`PEDIDO ${orden.orden.id}`} onPress={onVolver} />

      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <Text style={comun.titulo}>ENVÍO</Text>
        <Text style={comun.etiqueta}>✓  {orden.detalles.length} PRENDA(S) REVISADA(S)</Text>

        <View style={estilos.seccion}>
          <Text style={comun.etiquetaSuave}>PAQUETERÍA</Text>
          <View style={estilos.rejilla}>
            {PAQUETERIAS.map((nombre) => {
              const elegida = nombre === paqueteria;
              return (
                <Pressable
                  key={nombre}
                  onPress={() => setPaqueteria(nombre)}
                  disabled={bloqueada}
                  style={[estilos.opcion, elegida && estilos.opcionElegida]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: elegida, disabled: bloqueada }}
                >
                  <Text style={[comun.etiqueta, elegida && estilos.textoBlanco]}>{nombre.toUpperCase()}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={estilos.seccion}>
          <Text style={comun.etiquetaSuave} nativeID="etiquetaGuia">NÚMERO DE GUÍA</Text>
          <TextInput
            value={guia}
            onChangeText={(texto) => {
              setGuia(texto);
              setLeidaConCamara(false);
            }}
            editable={!bloqueada}
            placeholder="Escanéala o escríbela"
            placeholderTextColor={colores.suave}
            autoCapitalize="characters"
            maxLength={100}
            style={estilos.entrada}
            accessibilityLabelledBy="etiquetaGuia"
          />
          {leidaConCamara && <Text style={comun.etiquetaSuave}>LEÍDA CON LA CÁMARA</Text>}
          {!bloqueada && !sinCamara && (
            <Pressable onPress={abrirEscaner} style={[comun.enlace, estilos.izquierda]} accessibilityRole="button">
              <Text style={comun.enlaceTexto}>{guia ? 'ESCANEAR DE NUEVO' : 'ESCANEAR GUÍA'}</Text>
            </Pressable>
          )}
        </View>

        <AvisoSinCamara
          estado={camara.estado}
          otraForma="Escribe el número de guía con el teclado."
          onPedirPermiso={camara.pedirPermiso}
          onAbrirAjustes={camara.abrirAjustes}
        />

        {error && <Text style={[comun.cuerpo, estilos.error]}>{error}</Text>}
      </ScrollView>

      <View style={estilos.pie}>
        <Pressable
          onPress={confirmar}
          disabled={enviando}
          style={[comun.boton, enviando && comun.botonDeshabilitado]}
          accessibilityRole="button"
        >
          {enviando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={comun.botonTexto}>{bloqueada ? 'MARCAR COMO ENVIADO' : 'CONFIRMAR ENVÍO'}</Text>
          )}
        </Pressable>
      </View>

      <Escaner
        visible={escaneando}
        titulo={`PEDIDO ${orden.orden.id} · GUÍA`}
        indicacion="APUNTA AL CÓDIGO DE BARRAS DE LA GUÍA"
        tipos={CODIGOS_GUIA}
        aviso={aviso}
        onLeido={leido}
        onSeguir={aviso?.tipo === 'bien' ? cerrarDespuesDeLeer : quitarAviso}
        onCerrar={() => {
          setAviso(null);
          setEscaneando(false);
        }}
        onError={(mensaje) => {
          setEscaneando(false);
          camara.marcarError(mensaje);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  contenido: { paddingHorizontal: 20, paddingBottom: 20, gap: 18 },
  seccion: { gap: 10, marginTop: 10 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  opcion: { width: '48.5%', height: 44, borderWidth: 1, borderColor: colores.borde, alignItems: 'center', justifyContent: 'center' },
  opcionElegida: { backgroundColor: colores.texto, borderColor: colores.texto },
  textoBlanco: { color: '#fff' },
  entrada: { height: 40, borderBottomWidth: 1, borderColor: colores.texto, fontSize: 15, letterSpacing: 1, color: colores.texto, paddingHorizontal: 2 },
  izquierda: { alignItems: 'flex-start' },
  error: { color: colores.error },
  pie: { paddingHorizontal: 20, paddingVertical: 8 },
});
