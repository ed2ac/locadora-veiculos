import { useState } from "react";
import { NavLink } from "react-router-dom";

const links = [
  { para: "/locacoes", texto: "Locações" },
  { para: "/veiculos", texto: "Veículos" },
  { para: "/clientes", texto: "Clientes" },
  { para: "/manutencoes", texto: "Manutenções" },
  { para: "/modelos", texto: "Modelos" },
  { para: "/marcas", texto: "Marcas" },
  { para: "/categorias", texto: "Categorias" },
];

export function Navbar() {
  const [aberto, setAberto] = useState(false); // menu recolhido em telas pequenas
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container">
        <NavLink className="navbar-brand" to="/">Locadora</NavLink>
        <button className="navbar-toggler" type="button" aria-label="Menu" onClick={() => setAberto(!aberto)}>
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${aberto ? "show" : ""}`}>
          <ul className="navbar-nav ms-auto">
            {links.map((l) => (
              <li className="nav-item" key={l.para}>
                <NavLink className="nav-link" to={l.para} onClick={() => setAberto(false)}>{l.texto}</NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}
