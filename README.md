# TaskFlow — Sistema de Gerenciamento de Tarefas

Projeto acadêmico da A3 de Garantia da Qualidade de Software — UNIFACS.

## Requisitos
- Node.js instalado
- Visual Studio Code (ou outro editor)
- Google Chrome

## Instalação
Abra o terminal na pasta do projeto e execute:

```bash
npm install
```

## Executar a aplicação
Em um terminal:

```bash
npm run dev
```

Acesse: http://localhost:3000

## Abrir o Cypress
Com a aplicação ainda em execução, abra outro terminal e execute:

```bash
npm run cypress:open
```

Selecione E2E Testing, escolha Chrome e abra `taskflow.cy.js`.

## Executar os testes pelo terminal
Com a aplicação em execução:

```bash
npm run test:e2e
```

## Casos automatizados
O arquivo `cypress/e2e/taskflow.cy.js` contém os 15 casos CT001 a CT015 planejados no documento de especificação.

Observação: os resultados reais devem ser executados e registrados pela equipe. Não considere os testes aprovados antes de executá-los no ambiente.
