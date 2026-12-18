# DF_0001 — AI Governance

Sistema web para cadastro, acompanhamento e governança de casos de uso de Inteligência Artificial em uma organização.

## Funcionalidades

- Cadastro e consulta de áreas responsáveis.
- Cadastro e consulta de ferramentas de IA.
- Registro de casos de uso de IA.
- Classificação das informações utilizadas: pública, interna, pessoal ou confidencial.
- Consulta e filtragem de casos por status.
- Envio de casos para análise.
- Aprovação ou rejeição com identificação do revisor e comentário.
- Histórico persistente de revisões.
- Edição e reenvio de casos rejeitados.

## Tecnologias

**Backend:** Node.js, NestJS, TypeScript, Prisma ORM e PostgreSQL.

**Frontend:** SvelteKit, Svelte 5 e TypeScript.

**Infraestrutura:** Docker e Docker Compose.

## Arquitetura

A aplicação utiliza uma arquitetura separada em frontend, backend e banco de dados relacional.

- Frontend: interface web na porta 5173.
- Backend: API REST na porta 3000.
- Banco de dados: PostgreSQL 16.
- Persistência: volume Docker `postgres_data`.

O backend executa as migrations pendentes do Prisma durante sua inicialização.

## Pré-requisitos

- Docker Desktop instalado e em execução.
- Git (opcional, para clonar o repositório).

Não é necessário instalar Node.js ou PostgreSQL localmente para executar a aplicação via Docker Compose.
### Configuração local

Para execução do backend fora do Docker, copie o arquivo
`backend/.env.example` para `backend/.env` e ajuste as variáveis
de ambiente conforme necessário.

Na execução via Docker Compose, as configurações são fornecidas
automaticamente pelo próprio Compose.

## Como executar

Na raiz do projeto, execute:

```bash
docker compose up --build -d
```

### Endereços de acesso

- Aplicação: http://localhost:5173
- API: http://localhost:3000
- PostgreSQL: localhost:5433

### Verificar os containers

```bash
docker compose ps
```

### Consultar logs

```bash
docker compose logs -f
```

### Encerrar a aplicação

```bash
docker compose down
```

Os dados são mantidos no volume Docker `postgres_data`, mesmo após a parada dos containers.

Para remover também os dados persistidos:

```bash
docker compose down -v
```

**Atenção:** esse último comando apaga o volume do banco de dados.

## Testes

Os testes automatizados do backend utilizam Vitest.

Na pasta `backend`:

```bash
npm install
npm test
npm run build
```

Na pasta `frontend`:

```bash
npm install
npm run check
npm run build
```

## Fluxo de governança

1. Um usuário cadastra um caso de uso.
2. O caso é criado com status RASCUNHO.
3. O usuário envia o caso para análise.
4. O status passa para EM_ANALISE.
5. Um revisor registra sua decisão, identificação e comentário.
6. O caso passa para APROVADO ou REJEITADO.
7. As revisões permanecem armazenadas no histórico.

Casos rejeitados podem ser corrigidos e enviados novamente para análise, preservando o histórico anterior.

## Estrutura do projeto

```text
df-0001/
├── backend/
│   ├── prisma/
│   │   └── migrations/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Uso de ferramentas de IA

O ChatGPT foi utilizado como ferramenta de apoio durante o desenvolvimento, auxiliando na compreensão dos requisitos, discussão da arquitetura, implementação, troubleshooting e revisão de soluções.

As sugestões foram avaliadas pelo desenvolvedor, que executou os procedimentos, verificou os resultados dos builds e testes automatizados e realizou testes funcionais da aplicação.

O uso da ferramenta não substituiu a validação prática do funcionamento do sistema.

## Observações

Projeto desenvolvido como solução para o desafio técnico DF_0001.