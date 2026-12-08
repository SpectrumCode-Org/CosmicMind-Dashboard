describe("Cosmic Mind — Landing & Auth E2E", () => {
  it("loads the landing page and renders core project content", () => {
    cy.visit("/");
    cy.contains(/Cosmic Mind/i).should("be.visible");
  });

  it("validates login error feedback when API rejects credentials", () => {
    cy.intercept("POST", "**/api/login", {
      statusCode: 401,
      body: { detail: "Credenciais inválidas" },
    }).as("loginFailed");

    cy.visit("/login");
    cy.get('input[type="email"]').type("teste@cosmicmind.dev");
    cy.get('input[type="password"]').type("senha-errada");
    cy.contains("button", /ACESSAR/i).click();

    cy.wait("@loginFailed");
    cy.contains("E-mail ou senha incorretos.").should("be.visible");
  });

  it("logs in with mocked API response and redirects to /menu", () => {
    cy.intercept("POST", "**/api/login", {
      statusCode: 200,
      body: {
        id: "esp-1",
        nome: "Dra. Ana",
        email: "ana@cosmicmind.dev",
        tipo: "especialista",
        token: "mock-jwt-token",
      },
    }).as("loginOk");

    cy.visit("/login");
    cy.get('input[type="email"]').type("ana@cosmicmind.dev");
    cy.get('input[type="password"]').type("Senha123!");
    cy.contains("button", /ACESSAR/i).click();

    cy.wait("@loginOk");
    cy.url().should("include", "/menu");
  });
});
