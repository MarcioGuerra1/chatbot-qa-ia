// Configuração do Playwright
// A IA local pode demorar, por isso os tempos limite são maiores que o normal.
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 90_000,              // tempo máximo de cada teste
  expect: { timeout: 60_000 },  // tempo máximo esperando a resposta da IA aparecer
  workers: 1,                   // um teste por vez (a IA local não aguenta muitos ao mesmo tempo)
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // Sobe o servidor sozinho antes dos testes (ou usa o que já estiver rodando)
  webServer: {
    command: 'npm start',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
