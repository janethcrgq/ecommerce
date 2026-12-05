import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import bwipjs from 'bwip-js';

const URL_API = process.argv[2] ?? process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';
const CORREO = process.env.ADMIN_CORREO ?? 'admin@tienda.mx';
const CONTRASENIA = process.env.ADMIN_CONTRASENIA ?? 'Admin123!';
const PREFIJO = 'TIENDA-VAR-';

async function pedir(ruta, opciones = {}) {
  const respuesta = await fetch(`${URL_API}${ruta}`, opciones);
  const cuerpo = await respuesta.json().catch(() => null);
  if (!respuesta.ok || !cuerpo?.ok) {
    throw new Error(`${ruta}: ${cuerpo?.mensaje ?? respuesta.status}`);
  }
  return cuerpo.datos;
}

function html(texto) {
  return String(texto).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

const COLORES = { NEGRO: 'Negro', BLANCO: 'Blanco', GRIS: 'Gris', AZUL: 'Azul', ROJO: 'Rojo', VERDE: 'Verde', BEIGE: 'Beige' };

const sesion = await pedir('/auth/sesion', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ correo: CORREO, contrasenia: CONTRASENIA }),
});
const conToken = { headers: { Authorization: `Bearer ${sesion.token}` } };

const [variantes, productos] = await Promise.all([
  pedir('/variantes', conToken),
  pedir('/admin/productos', conToken),
]);
const nombres = new Map(productos.map((p) => [p.id, p.nombre]));

const ordenadas = [...variantes].sort((a, b) => a.productoId - b.productoId || a.id - b.id);
const etiquetas = ordenadas.map((v) => {
  const qr = bwipjs.toSVG({ bcid: 'qrcode', text: `${PREFIJO}${v.id}`, scale: 3, eclevel: 'M' });
  return `
    <figure class="etiqueta">
      ${qr}
      <figcaption>
        <strong>${html((nombres.get(v.productoId) ?? `Producto ${v.productoId}`).toUpperCase())}</strong>
        <span>${html(v.talla)} · ${html(COLORES[v.color] ?? v.color)}</span>
        <small>${PREFIJO}${v.id}</small>
      </figcaption>
    </figure>`;
});

const guiaPrueba = '7401228655901';
const barras = bwipjs.toSVG({ bcid: 'code128', text: guiaPrueba, scale: 2, height: 16, includetext: true, textxalign: 'center' });

const pagina = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Etiquetas de la tienda</title>
<style>
  body { margin: 24px; font-family: 'Helvetica Neue', Arial, sans-serif; color: #000; }
  h1 { font-size: 13px; font-weight: 500; letter-spacing: .08em; margin: 0 0 4px; }
  p { font-size: 12px; color: #555; margin: 0 0 20px; }
  .rejilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
  .etiqueta { margin: 0; border: 1px solid #000; padding: 14px; display: flex; flex-direction: column; align-items: center; gap: 10px; break-inside: avoid; }
  .etiqueta svg { width: 120px; height: 120px; }
  figcaption { display: flex; flex-direction: column; align-items: center; gap: 3px; text-align: center; }
  strong { font-size: 10px; font-weight: 500; letter-spacing: .06em; }
  span { font-size: 11px; }
  small { font-size: 9px; color: #555; letter-spacing: .06em; }
  .guia { margin-top: 32px; border: 1px solid #000; padding: 18px; max-width: 360px; break-inside: avoid; }
  .guia svg { width: 100%; height: auto; }
</style>
</head>
<body>
<h1>ETIQUETAS DE LA TIENDA · ${etiquetas.length} PRENDAS</h1>
<p>Generadas desde ${html(URL_API)}. Imprímelas o escanéalas directo de la pantalla con la app.</p>
<div class="rejilla">${etiquetas.join('')}</div>
<section class="guia">
  <h1>GUÍA DE PRUEBA · ESTAFETA</h1>
  <p>Para probar el último paso de la app.</p>
  ${barras}
</section>
</body>
</html>`;

const destino = fileURLToPath(new URL('./etiquetas.html', import.meta.url));
await writeFile(destino, pagina);
console.log(`Listo: ${etiquetas.length} etiquetas en ${destino}`);
