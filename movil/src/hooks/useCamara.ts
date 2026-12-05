import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { Camera } from 'expo-camera';

export type EstadoCamara =
  | { tipo: 'buscando' }
  | { tipo: 'sin-preguntar' }
  | { tipo: 'sin-permiso'; puedePreguntar: boolean }
  | { tipo: 'error'; mensaje: string }
  | { tipo: 'lista' };

export function useCamara() {
  const [estado, setEstado] = useState<EstadoCamara>({ tipo: 'buscando' });

  useEffect(() => {
    let vigente = true;

    async function revisar() {
      const permiso = await Camera.getCameraPermissionsAsync();
      if (!vigente) return;

      if (permiso.granted) setEstado({ tipo: 'lista' });
      else if (permiso.canAskAgain) setEstado({ tipo: 'sin-preguntar' });
      else setEstado({ tipo: 'sin-permiso', puedePreguntar: false });
    }

    function revisarSinTronar() {
      revisar().catch(() => {
        if (vigente) setEstado({ tipo: 'error', mensaje: 'Este aparato no tiene cámara disponible.' });
      });
    }

    revisarSinTronar();

    const suscripcion = AppState.addEventListener('change', (estadoApp) => {
      if (estadoApp === 'active') revisarSinTronar();
    });

    return () => {
      vigente = false;
      suscripcion.remove();
    };
  }, []);

  async function pedirPermiso(): Promise<boolean> {
    try {
      const permiso = await Camera.requestCameraPermissionsAsync();

      if (permiso.granted) {
        setEstado({ tipo: 'lista' });
        return true;
      }

      setEstado({ tipo: 'sin-permiso', puedePreguntar: permiso.canAskAgain });
      return false;
    } catch {
      setEstado({ tipo: 'error', mensaje: 'No se pudo usar la cámara de este aparato.' });
      return false;
    }
  }

  function marcarError(mensaje: string) {
    setEstado({ tipo: 'error', mensaje });
  }

  function abrirAjustes() {
    Linking.openSettings().catch(() => {});
  }

  return { estado, pedirPermiso, marcarError, abrirAjustes };
}
