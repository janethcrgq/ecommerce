import { Link } from 'react-router';

export function PiePagina() {
  return (
    <footer className="pie">
      <nav>
        <Link to="/productos">Colección</Link>
        <Link to="/ordenes">Mis órdenes</Link>
        <Link to="/entrar">Mi cuenta</Link>
      </nav>
      <span>Tienda en Línea · Proyecto de Temas Emergentes de Aplicaciones Web · Equipo Morado</span>
    </footer>
  );
}
