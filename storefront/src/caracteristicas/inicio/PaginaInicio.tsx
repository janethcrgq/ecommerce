import { Link } from 'react-router';
import { EstadoDatos } from '../../compartido/componentes/EstadoDatos';
import { urlImagen } from '../../compartido/formato';
import { useDatos } from '../../compartido/hooks/useDatos';
import { useTitulo } from '../../compartido/hooks/useTitulo';
import { listarProductos } from '../catalogo/catalogoServicio';
import { ProductoTarjeta } from '../catalogo/ProductoTarjeta';

// cuántos productos se muestran en el inicio
const CANTIDAD_DESTACADOS = 8;

export default function PaginaInicio() {
  useTitulo();

  const { resultado, recargar } = useDatos(() => listarProductos({ ordenarPor: 'nombre' }), []);
  const productos = resultado.tipo === 'listo' ? resultado.datos : [];
  const fotosPortada = ['sudadera azul', 'pantalón azul', 'sudadera verde']
    .map((nombre) => productos.find((p) => p.nombre.toLowerCase() === nombre))
    .filter((p) => p !== undefined);
  const portadas = fotosPortada.length === 3 ? fotosPortada : productos.slice(0, 3);

  return (
    <>
      <section className="portada">
        {portadas.map((p, n) => (
          <Link key={p.id} to={`/productos/${p.id}`} className={`portada__foto portada__foto--${n + 1}`}>
            <img src={urlImagen(p.imagen)} alt={p.nombre} />
          </Link>
        ))}
        <div className="portada__texto">
          <h1>Nueva colección</h1>
          <Link to="/productos">Ver todo</Link>
        </div>
      </section>

      <section className="pagina pagina--ancha">
        <div className="seccion__cabecera">
          <h2>Lo más nuevo</h2>
          <Link to="/productos">Ver todo</Link>
        </div>

        <EstadoDatos
          resultado={resultado}
          alReintentar={recargar}
          estaVacio={(lista) => lista.length === 0}
          tituloVacio="Todavía no hay productos"
          textoVacio="Estamos preparando el catálogo. Vuelve pronto."
        >
          {(lista) => (
            <div className="rejilla">
              {lista.slice(0, CANTIDAD_DESTACADOS).map((producto) => (
                <ProductoTarjeta key={producto.id} producto={producto} />
              ))}
            </div>
          )}
        </EstadoDatos>
      </section>
    </>
  );
}
