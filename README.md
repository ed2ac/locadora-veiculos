# Locadora de Veículos

**Aluno:** Eduardo Alves Carvalho

Aplicação web para gerenciar uma locadora de veículos: cadastro da frota (marcas, categorias, modelos, veículos e manutenções), dos clientes e de todo o ciclo da locação, da retirada à devolução, com contrato, vistorias, pagamentos e nota fiscal.

Feita em **React + TypeScript** (Vite), com **Bootstrap** na interface, **React Router** na navegação e uma API REST simulada pelo **JSON Server** (`db.json`), acessada com **Axios**.

## Como executar

Pré-requisito: Node.js 20 ou mais recente.

```bash
npm install        # instala as dependências
npm run server     # sobe a API (JSON Server) em http://localhost:3001
npm run dev        # em outro terminal: sobe a aplicação em http://localhost:5173
```

A API precisa estar rodando para a aplicação funcionar. O `db.json` já vem com dados de exemplo.

## Funcionalidades

**Cadastros (RF01–RF06):** marcas, categorias (com o valor da diária), modelos (marca e categoria escolhidas em listas), veículos (placa e chassi não se repetem), manutenções com histórico por veículo e clientes (CPF e CNH não se repetem).

**Locação (RF07–RF13):**
- nova locação escolhendo cliente, veículo disponível e datas; o valor previsto é calculado na hora (nº de diárias × diária da categoria);
- ao registrar, o sistema gera o **contrato** (número único `CT-AAAA-0001`) e a **vistoria de retirada** (km, combustível e observações);
- na tela de detalhes: **pagamentos** (vários por locação), **devolução** (vistoria de devolução, recálculo do valor pelas diárias reais e atualização do km do veículo), **nota fiscal** e cancelamento.

**Consultas (RF14–RF16):** locações filtradas por status e por cliente, detalhes completos de cada locação e situação de cada veículo (disponível, locado ou em manutenção).

**Regras de negócio:**

| Regra | Como funciona |
|---|---|
| RN01 | Veículo com locação em aberto não aparece na lista de disponíveis (e é conferido de novo ao salvar) |
| RN02 | A devolução prevista tem que ser depois da retirada |
| RN03 | Cliente com CNH vencida na data da retirada não pode locar |
| RN04 | O km de devolução não pode ser menor que o de retirada |
| RN05 | A nota fiscal só é emitida com a locação finalizada (uma por locação) |
| RN06 | Registro com dependentes não é excluído (ex.: marca com modelos) e o sistema avisa |

Um veículo aparece "em manutenção" quando tem uma manutenção com data de hoje ou futura (agendada).

## Estrutura

```
locadora-veiculos/
├── db.json              dados da API (JSON Server)
└── src/
    ├── components/      Button, Input, Select, TextArea, Table<T>, Modal, Alert, Navbar, Card
    ├── models/          uma interface por entidade do MER, valores iniciais e funções de cálculo
    ├── pages/           uma tela por funcionalidade (listas, formulários, detalhes e devolução)
    ├── service/         api.ts (Axios) e um serviço por entidade: listar, buscarPorId, criar, atualizar, excluir
    ├── App.tsx          rotas
    └── main.tsx
```

As páginas usam apenas os componentes de `components/` e nunca acessam a API diretamente: tudo passa pelos serviços.

## Telas

| Início | Veículos |
|---|---|
| ![Início](docs/prints/01-inicio.png) | ![Veículos](docs/prints/02-veiculos.png) |

| Locações | Nova locação |
|---|---|
| ![Locações](docs/prints/03-locacoes.png) | ![Nova locação](docs/prints/04-nova-locacao.png) |

| Detalhes da locação | Clientes |
|---|---|
| ![Detalhes da locação](docs/prints/05-detalhe-locacao.png) | ![Clientes](docs/prints/06-clientes.png) |
