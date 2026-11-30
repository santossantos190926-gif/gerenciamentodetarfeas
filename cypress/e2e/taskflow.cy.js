describe("TaskFlow - casos de teste A3", () => {
  const createTask = (title, description = "Descrição de teste") => {
    cy.get('[data-cy="task-title"]').clear().type(title);
    if (description) cy.get('[data-cy="task-description"]').clear().type(description);
    cy.get('[data-cy="submit-task"]').click();
  };

  beforeEach(() => {
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.clear();
      }
    });
  });

  it("CT001 - Cadastrar tarefa válida", () => {
    createTask("Estudar Java");
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.contains('[data-cy="task-name"]', "Estudar Java").should("be.visible");
  });

  it("CT002 - Impedir cadastro sem título", () => {
    cy.get('[data-cy="submit-task"]').click();
    cy.get('[data-cy="title-error"]').should("contain", "Informe um título válido");
    cy.get('[data-cy="task-card"]').should("not.exist");
  });

  it("CT003 - Consultar tarefas", () => {
    createTask("Ler material da aula");
    createTask("Fazer atividade");
    cy.get('[data-cy="task-card"]').should("have.length", 2);
  });

  it("CT004 - Editar tarefa", () => {
    createTask("Título antigo");
    cy.get('[data-cy="edit-task"]').click();
    cy.get('[data-cy="task-title"]').clear().type("Título atualizado");
    cy.get('[data-cy="submit-task"]').click();
    cy.contains('[data-cy="task-name"]', "Título atualizado").should("be.visible");
  });

  it("CT005 - Excluir tarefa", () => {
    createTask("Tarefa para excluir");
    cy.get('[data-cy="delete-task"]').click();
    cy.get('[data-cy="task-card"]').should("not.exist");
    cy.get('[data-cy="stat-total"]').should("have.text", "0");
  });

  it("CT006 - Concluir tarefa", () => {
    createTask("Tarefa pendente");
    cy.get('[data-cy="toggle-task"]').click();
    cy.get('[data-cy="task-status"]').should("contain", "Concluída");
  });

  it("CT007 - Reabrir tarefa", () => {
    createTask("Tarefa concluída");
    cy.get('[data-cy="toggle-task"]').click();
    cy.get('[data-cy="toggle-task"]').click();
    cy.get('[data-cy="task-status"]').should("contain", "Pendente");
  });

  it("CT008 - Definir prioridade alta", () => {
    cy.get('[data-cy="task-title"]').type("Tarefa urgente");
    cy.get('[data-cy="task-priority"]').select("high");
    cy.get('[data-cy="submit-task"]').click();
    cy.get('[data-cy="task-card"]').should("contain", "Alta");
  });

  it("CT009 - Definir data de vencimento", () => {
    cy.get('[data-cy="task-title"]').type("Entregar trabalho");
    cy.get('[data-cy="task-due-date"]').type("2026-12-01");
    cy.get('[data-cy="submit-task"]').click();
    cy.get('[data-cy="task-card"]').should("contain", "01/12/2026");
  });

  it("CT010 - Pesquisar tarefa pelo título", () => {
    createTask("Estudar Cypress");
    createTask("Organizar arquivos");
    cy.get('[data-cy="search-input"]').type("Cypress");
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="task-card"]').should("contain", "Estudar Cypress");
  });

  it("CT011 - Pesquisar tarefa inexistente", () => {
    createTask("Estudar Java");
    cy.get('[data-cy="search-input"]').type("Tarefa que não existe");
    cy.get('[data-cy="empty-state"]').should("contain", "Nenhuma tarefa encontrada");
    cy.get('[data-cy="task-card"]').should("not.exist");
  });

  it("CT012 - Filtrar por status", () => {
    createTask("Tarefa pendente");
    createTask("Tarefa finalizada");
    cy.get('[data-cy="task-card"]').eq(1).find('[data-cy="toggle-task"]').click();
    cy.get('[data-cy="nav-completed"]').click();
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="task-card"]').should("contain", "Tarefa finalizada");
  });

  it("CT013 - Cadastrar tarefa sem descrição", () => {
    createTask("Tarefa sem descrição", "");
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="task-card"]').should("contain", "Tarefa sem descrição");
  });

  it("CT014 - Impedir título somente com espaços", () => {
    cy.get('[data-cy="task-title"]').type("   ");
    cy.get('[data-cy="submit-task"]').click();
    cy.get('[data-cy="title-error"]').should("contain", "Informe um título válido");
    cy.get('[data-cy="task-card"]').should("not.exist");
  });

  it("CT015 - Conferir dados após edição", () => {
    createTask("Tarefa original", "Descrição original");
    cy.get('[data-cy="edit-task"]').click();
    cy.get('[data-cy="task-title"]').clear().type("Tarefa revisada");
    cy.get('[data-cy="task-description"]').clear().type("Nova descrição");
    cy.get('[data-cy="task-priority"]').select("high");
    cy.get('[data-cy="submit-task"]').click();
    cy.get('[data-cy="task-card"]').should("contain", "Tarefa revisada")
      .and("contain", "Nova descrição")
      .and("contain", "Alta");
  });
});

describe("TaskFlow - casos de teste adicionais A3 (CT016 a CT027)", () => {
  const createTask = (title, description = "") => {
    cy.get('[data-cy="task-title"]').clear().type(title);
    if (description) cy.get('[data-cy="task-description"]').clear().type(description);
    cy.get('[data-cy="submit-task"]').click();
  };

  beforeEach(() => {
    // O Cypress limpa o localStorage entre os testes; cada teste começa sem tarefas.
    cy.visit("/");
  });

  it("CT016 - Filtrar tarefas pendentes", () => {
    createTask("Tarefa A");
    createTask("Tarefa B");
    cy.get('[data-cy="task-card"]').eq(0).find('[data-cy="toggle-task"]').click();
    cy.get('[data-cy="nav-pending"]').click();
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="task-card"]').should("contain", "Tarefa B");
  });

  it("CT017 - Voltar ao filtro Todas as tarefas", () => {
    createTask("Tarefa A");
    createTask("Tarefa B");
    cy.get('[data-cy="task-card"]').eq(0).find('[data-cy="toggle-task"]').click();
    cy.get('[data-cy="nav-completed"]').click();
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="nav-all"]').click();
    cy.get('[data-cy="task-card"]').should("have.length", 2);
  });

  it("CT018 - Pesquisar sem diferenciar maiúsculas e minúsculas", () => {
    createTask("Estudar Cypress");
    createTask("Organizar arquivos");
    cy.get('[data-cy="search-input"]').type("cypress");
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="task-card"]').should("contain", "Estudar Cypress");
  });

  it("CT019 - Pesquisar combinado com filtro de status", () => {
    createTask("Estudar Java");
    createTask("Estudar Cypress");
    cy.get('[data-cy="task-card"]').eq(1).find('[data-cy="toggle-task"]').click();
    cy.get('[data-cy="nav-completed"]').click();
    cy.get('[data-cy="search-input"]').type("Estudar");
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="task-card"]').should("contain", "Estudar Cypress");
  });

  it("CT020 - Limite de 100 caracteres no título", () => {
    const limite = "a".repeat(100);
    cy.get('[data-cy="task-title"]').type("a".repeat(101), { delay: 0 });
    cy.get('[data-cy="task-title"]').invoke("val").should("have.length", 100);
    cy.get('[data-cy="submit-task"]').click();
    cy.get('[data-cy="task-name"]').should("have.text", limite);
  });

  it("CT021 - Título com HTML é exibido como texto", () => {
    createTask("<b>negrito</b>");
    cy.get('[data-cy="task-name"]').should("have.text", "<b>negrito</b>");
    cy.get('[data-cy="task-name"] b').should("not.exist");
  });

  it("CT022 - Cancelar edição mantém a tarefa original", () => {
    createTask("Título original");
    cy.get('[data-cy="edit-task"]').click();
    cy.get('[data-cy="task-title"]').clear().type("Título que não deve salvar");
    cy.get('[data-cy="cancel-edit"]').click();
    cy.get('[data-cy="task-title"]').should("have.value", "");
    cy.get('[data-cy="submit-label"]').should("contain", "Adicionar tarefa");
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="task-name"]').should("have.text", "Título original");
  });

  it("CT023 - Tarefas permanecem após recarregar a página", () => {
    createTask("Tarefa persistente");
    cy.reload();
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="task-name"]').should("have.text", "Tarefa persistente");
  });

  it("CT024 - Impedir título somente com espaços na edição", () => {
    createTask("Título válido");
    cy.get('[data-cy="edit-task"]').click();
    cy.get('[data-cy="task-title"]').clear().type("   ");
    cy.get('[data-cy="submit-task"]').click();
    cy.get('[data-cy="title-error"]').should("contain", "Informe um título válido");
    cy.get('[data-cy="task-name"]').should("have.text", "Título válido");
  });

  it("CT025 - Excluir remove apenas a tarefa selecionada", () => {
    createTask("Tarefa A");
    createTask("Tarefa B");
    cy.get('[data-cy="task-card"]').eq(0).find('[data-cy="delete-task"]').click();
    cy.get('[data-cy="task-card"]').should("have.length", 1);
    cy.get('[data-cy="task-name"]').should("have.text", "Tarefa B");
  });

  it("CT026 - Contadores do resumo são atualizados", () => {
    createTask("Tarefa A");
    createTask("Tarefa B");
    cy.get('[data-cy="task-card"]').eq(0).find('[data-cy="toggle-task"]').click();
    cy.get('[data-cy="stat-total"]').should("have.text", "2");
    cy.get('[data-cy="stat-pending"]').should("have.text", "1");
    cy.get('[data-cy="stat-completed"]').should("have.text", "1");
  });

  it("CT027 - Menu lateral atualiza título da lista e rótulo do filtro", () => {
    cy.get('[data-cy="nav-pending"]').click();
    cy.get("#list-heading").should("have.text", "Tarefas pendentes");
    cy.get('[data-cy="current-filter"]').should("have.text", "Pendentes");
    cy.get('[data-cy="nav-completed"]').click();
    cy.get("#list-heading").should("have.text", "Tarefas concluídas");
    cy.get('[data-cy="current-filter"]').should("have.text", "Concluídas");
  });
});
