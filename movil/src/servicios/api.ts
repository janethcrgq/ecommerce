import axios from 'axios';

export const URL_API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';

export const api = axios.create({
  baseURL: URL_API,
  timeout: 8000,
});

export interface Sobre<T> {
  ok: true;
  datos: T;
}

let token: string | null = null;

export function ponerToken(nuevo: string | null) {
  token = nuevo;
}

api.interceptors.request.use((config) => {
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let alVencerSesion: () => void = () => {};

export function registrarAlVencerSesion(funcion: () => void) {
  alVencerSesion = funcion;
}

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && token) {
      token = null;
      alVencerSesion();
    }
    return Promise.reject(error);
  },
);

const MENSAJES_POR_CODIGO: Record<string, string> = {
  TransicionEstadoInvalidaError: 'Este pedido ya no está listo para enviarse. Actualiza la lista.',
  EnvioYaRegistradoError: 'Este pedido ya tiene una guía registrada.',
  OrdenNoEncontradaError: 'Ese pedido ya no existe.',
  CredencialesInvalidasError: 'Correo o contraseña incorrectos.',
};

export function mensajeDeError(e: unknown, generico: string): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) return `No hay conexión con ${URL_API}. ¿Misma red WiFi? ¿IP correcta?`;
    if (e.response.status === 401 && !e.config?.url?.startsWith('/auth/')) {
      return 'Tu sesión terminó. Inicia sesión de nuevo.';
    }

    const codigo = e.response.data?.codigo;
    if (typeof codigo === 'string' && MENSAJES_POR_CODIGO[codigo]) return MENSAJES_POR_CODIGO[codigo];

    const mensaje = e.response.data?.mensaje;
    if (Array.isArray(mensaje)) return mensaje.join('. ');
    if (typeof mensaje === 'string') return mensaje;
  }
  return generico;
}
