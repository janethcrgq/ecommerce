import type { ImageSourcePropType } from 'react-native';
import { URL_API } from './api.ts';

const FOTOS_SEMILLA: Record<string, ImageSourcePropType> = {
  'camiseta-beige.jpg': require('../../assets/productos/camiseta-beige.jpg'),
  'camiseta-blanca.jpg': require('../../assets/productos/camiseta-blanca.jpg'),
  'camiseta-gris.jpg': require('../../assets/productos/camiseta-gris.jpg'),
  'camiseta-negra.jpg': require('../../assets/productos/camiseta-negra.jpg'),
  'camiseta-polo-azul.jpg': require('../../assets/productos/camiseta-polo-azul.jpg'),
  'gorra-beige.jpg': require('../../assets/productos/gorra-beige.jpg'),
  'gorra-negra.jpg': require('../../assets/productos/gorra-negra.jpg'),
  'jogger-gris.jpg': require('../../assets/productos/jogger-gris.jpg'),
  'pantalon-azul.jpg': require('../../assets/productos/pantalon-azul.jpg'),
  'pantalon-chino-beige.jpg': require('../../assets/productos/pantalon-chino-beige.jpg'),
  'pantalon-negro.jpg': require('../../assets/productos/pantalon-negro.jpg'),
  'sudadera-azul.jpg': require('../../assets/productos/sudadera-azul.jpg'),
  'sudadera-gris.jpg': require('../../assets/productos/sudadera-gris.jpg'),
  'sudadera-negra-gorro.jpg': require('../../assets/productos/sudadera-negra-gorro.jpg'),
  'sudadera-verde.jpg': require('../../assets/productos/sudadera-verde.jpg'),
};

export function fotoDePrenda(imagen: string): ImageSourcePropType | null {
  if (!imagen) return null;
  if (/^https?:\/\//i.test(imagen)) return { uri: imagen };
  if (imagen.startsWith('/uploads/')) return { uri: `${URL_API}${imagen}` };

  const nombre = imagen.split('/').pop() ?? imagen;
  return FOTOS_SEMILLA[nombre] ?? null;
}
