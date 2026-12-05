import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ponerToken, registrarAlVencerSesion } from './src/servicios/api.ts';
import { PantallaSesion } from './src/pantallas/PantallaSesion.tsx';
import { PantallaPedidos } from './src/pantallas/PantallaPedidos.tsx';
import { PantallaSurtir } from './src/pantallas/PantallaSurtir.tsx';
import { PantallaEnvio } from './src/pantallas/PantallaEnvio.tsx';
import { PantallaListo } from './src/pantallas/PantallaListo.tsx';
import type { Envio, OrdenDetalle, Sesion } from './src/tipos.ts';
import { colores } from './src/tema.ts';

type Pantalla =
  | { tipo: 'pedidos' }
  | { tipo: 'surtir'; ordenId: number }
  | { tipo: 'envio'; orden: OrdenDetalle }
  | { tipo: 'listo'; orden: OrdenDetalle; envio: Envio };

export default function App() {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [avisoSesion, setAvisoSesion] = useState<string | null>(null);
  const [pantalla, setPantalla] = useState<Pantalla>({ tipo: 'pedidos' });
  const [revisadas, setRevisadas] = useState<Record<number, number>>({});

  useEffect(() => {
    registrarAlVencerSesion(() => {
      setSesion(null);
      setAvisoSesion('Tu sesión terminó. Inicia sesión de nuevo.');
    });
  }, []);

  useEffect(() => {
    const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!sesion || pantalla.tipo === 'pedidos') return false;
      if (pantalla.tipo === 'envio') setPantalla({ tipo: 'surtir', ordenId: pantalla.orden.orden.id });
      else setPantalla({ tipo: 'pedidos' });
      return true;
    });
    return () => suscripcion.remove();
  }, [sesion, pantalla]);

  function entrar(nueva: Sesion) {
    ponerToken(nueva.token);
    setAvisoSesion(null);
    setSesion(nueva);
    setPantalla({ tipo: 'pedidos' });
  }

  function salir() {
    ponerToken(null);
    setSesion(null);
    setRevisadas({});
  }

  function revisar(detalleId: number) {
    setRevisadas((antes) => ({ ...antes, [detalleId]: (antes[detalleId] ?? 0) + 1 }));
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.pantalla}>
        <StatusBar style="dark" />

        {!sesion && <PantallaSesion aviso={avisoSesion} onEntrar={entrar} />}

        {sesion && pantalla.tipo === 'pedidos' && (
          <PantallaPedidos
            correo={sesion.usuario.correo}
            onAbrir={(ordenId) => setPantalla({ tipo: 'surtir', ordenId })}
            onSalir={salir}
          />
        )}

        {sesion && pantalla.tipo === 'surtir' && (
          <PantallaSurtir
            ordenId={pantalla.ordenId}
            revisadas={revisadas}
            onRevisar={revisar}
            onVolver={() => setPantalla({ tipo: 'pedidos' })}
            onContinuar={(orden) => setPantalla({ tipo: 'envio', orden })}
          />
        )}

        {sesion && pantalla.tipo === 'envio' && (
          <PantallaEnvio
            orden={pantalla.orden}
            onVolver={() => setPantalla({ tipo: 'surtir', ordenId: pantalla.orden.orden.id })}
            onEnviado={(envio) => setPantalla({ tipo: 'listo', orden: pantalla.orden, envio })}
          />
        )}

        {sesion && pantalla.tipo === 'listo' && (
          <PantallaListo
            orden={pantalla.orden}
            envio={pantalla.envio}
            onSiguiente={() => setPantalla({ tipo: 'pedidos' })}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
});
