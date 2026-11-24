import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Card } from "../components/Card";

const atalhos = [
  { titulo: "Locações", texto: "Registrar locações, devoluções, pagamentos e notas fiscais.", rota: "/locacoes" },
  { titulo: "Veículos", texto: "Frota, situação de cada veículo e manutenções.", rota: "/veiculos" },
  { titulo: "Clientes", texto: "Cadastro de clientes e dados da CNH.", rota: "/clientes" },
  { titulo: "Modelos, marcas e categorias", texto: "Cadastros básicos da frota e valor das diárias.", rota: "/modelos" },
];

export function Home() {
  const navigate = useNavigate();
  return (
    <>
      <h2 className="mb-4">Sistema de Locação de Veículos</h2>
      <div className="row">
        {atalhos.map((a) => (
          <div className="col-md-6 col-lg-3" key={a.titulo}>
            <Card title={a.titulo} footer={<Button label="Abrir" onClick={() => navigate(a.rota)} />}>
              <p className="mb-0">{a.texto}</p>
            </Card>
          </div>
        ))}
      </div>
    </>
  );
}
