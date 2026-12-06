import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { iniciarSesion } from '../servicios/tienda.ts';
import { mensajeDeError } from '../servicios/api.ts';
import type { Sesion } from '../tipos.ts';
import { colores, comun } from '../tema.ts';

interface Props {
  aviso: string | null;
  onEntrar: (sesion: Sesion) => void;
}

export function PantallaSesion({ aviso, onEntrar }: Props) {
  const [correo, setCorreo] = useState('');
  const [contrasenia, setContrasenia] = useState('');
  const [entrando, setEntrando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function entrar() {
    if (!correo.trim() || !contrasenia) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }

    setEntrando(true);
    setError(null);
    try {
      const sesion = await iniciarSesion(correo.trim(), contrasenia);

      if (sesion.usuario.rol !== 'ADMINISTRADOR') {
        setError('Esta app es sólo para el personal de la tienda.');
        return;
      }
      onEntrar(sesion);
    } catch (e) {
      setError(mensajeDeError(e, 'No se pudo iniciar sesión.'));
    } finally {
      setEntrando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={estilos.envoltura} behavior="padding">
      <ScrollView contentContainerStyle={estilos.pantalla} keyboardShouldPersistTaps="handled">
        <View style={estilos.marca}>
          <Text style={estilos.logo}>TIENDA{'\n'}EN LÍNEA</Text>
          <Text style={comun.etiquetaSuave}>ALMACÉN · SURTIR PEDIDOS</Text>
        </View>

        <View style={estilos.formulario}>
          {aviso && <Text style={comun.cuerpo}>{aviso}</Text>}

          <View style={estilos.campo}>
            <Text style={comun.etiquetaSuave} nativeID="etiquetaCorreo">CORREO</Text>
            <TextInput
              value={correo}
              onChangeText={setCorreo}
              style={estilos.entrada}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              accessibilityLabelledBy="etiquetaCorreo"
            />
          </View>

          <View style={estilos.campo}>
            <Text style={comun.etiquetaSuave} nativeID="etiquetaContrasenia">CONTRASEÑA</Text>
            <TextInput
              value={contrasenia}
              onChangeText={setContrasenia}
              style={estilos.entrada}
              secureTextEntry
              onSubmitEditing={entrar}
              accessibilityLabelledBy="etiquetaContrasenia"
            />
          </View>

          {error && <Text style={[comun.cuerpo, estilos.error]}>{error}</Text>}

          <Pressable
            onPress={entrar}
            disabled={entrando}
            style={[comun.boton, entrando && comun.botonDeshabilitado]}
            accessibilityRole="button"
          >
            {entrando ? <ActivityIndicator color="#fff" /> : <Text style={comun.botonTexto}>ENTRAR</Text>}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  envoltura: { flex: 1 },
  pantalla: { flexGrow: 1, gap: 32, paddingHorizontal: 20, justifyContent: 'space-between', paddingTop: 40, paddingBottom: 24 },
  marca: { gap: 14 },
  logo: { fontFamily: 'serif', fontSize: 40, lineHeight: 40, color: colores.texto },
  formulario: { gap: 22 },
  campo: { gap: 4 },
  entrada: { height: 40, borderBottomWidth: 1, borderColor: colores.texto, fontSize: 14, color: colores.texto, paddingHorizontal: 2 },
  error: { color: colores.error },
});
