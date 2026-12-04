// los enlaces cambian según haya sesión o no, pero eso solo acomoda lo que se ve:
// la protección de verdad la hace el servicio.
import { Link, NavLink, useLocation, useSearchParams } from 'react-router';
import { useCarrito } from '../../caracteristicas/carrito/CarritoContext';
import { listarCategorias } from '../../caracteristicas/catalogo/catalogoServicio';
import { useSesion } from '../../caracteristicas/sesion/SesionContext';
import { useDatos } from '../hooks/useDatos';

export function Encabezado() {
  const { usuario, cerrarSesion } = useSesion();
  const { cantidadPiezas } = useCarrito();
  const { pathname } = useLocation();
  const [parametros] = useSearchParams();
  const categorias = useDatos(listarCategorias, []);
  const lista = categorias.resultado.tipo === 'listo' ? categorias.resultado.datos : [];

  const esCliente = usuario?.rol === 'CLIENTE';
  const categoriaActual = pathname === '/productos' ? parametros.get('categoria') ?? '' : null;

  return (
    <header className="encabezado">
      <div className="encabezado__barra">
        <Link to="/" className="encabezado__marca">
          TIENDA EN LÍNEA
        </Link>

        <div className="encabezado__acciones">
          <Link to="/productos" className="encabezado__accion encabezado__buscar">
            Buscar
          </Link>
          {usuario ? (
            <button className="encabezado__accion" onClick={cerrarSesion}>
              {usuario.nombre.split(' ')[0]} · Salir
            </button>
          ) : (
            <Link to="/entrar" className="encabezado__accion">
              Iniciar sesión
            </Link>
          )}
          {esCliente && (
            <NavLink to="/ordenes" className="encabezado__accion encabezado__ordenes">
              Mis órdenes
            </NavLink>
          )}
          <Link to={esCliente ? '/carrito' : '/entrar'} className="encabezado__accion">
            Bolsa ({esCliente ? cantidadPiezas : 0})
          </Link>
        </div>
      </div>

      <nav className="encabezado__nav" aria-label="Categorías">
        <Link to="/productos" className={categoriaActual === '' ? 'active' : ''}>
          Ver todo
        </Link>
        {lista.map((c) => (
          <Link
            key={c.id}
            to={`/productos?categoria=${c.id}`}
            className={categoriaActual === String(c.id) ? 'active' : ''}
          >
            {c.nombre}
          </Link>
        ))}
      </nav>
    </header>
  );
}
