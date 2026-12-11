// =====================================================================
// TESTES DE API (determinísticos: o resultado é sempre o mesmo)
// Testam as validações do servidor, que NÃO dependem da IA.
// Rodar: npm run test:api
// =====================================================================
const { test, expect } = require('@playwright/test');

test.describe('API /chat - validações', () => {
  test('CT-API01 - Mensagem vazia retorna 400', async ({ request }) => {
    const resposta = await request.post('/chat', { data: { mensagem: '' } });

    expect(resposta.status()).toBe(400);
    expect(await resposta.json()).toEqual({ erro: 'A mensagem não pode ser vazia' });
  });

  test('CT-API02 - Mensagem só com espaços retorna 400', async ({ request }) => {
    const resposta = await request.post('/chat', { data: { mensagem: '     ' } });

    expect(resposta.status()).toBe(400);
  });

  test('CT-API03 - Sem o campo "mensagem" retorna 400', async ({ request }) => {
    const resposta = await request.post('/chat', { data: { texto: 'oi' } });

    expect(resposta.status()).toBe(400);
  });

  // Valor-limite: 500 é o máximo permitido, 501 deve ser recusado
  test('CT-API04 - Mensagem com 501 caracteres retorna 400', async ({ request }) => {
    const resposta = await request.post('/chat', { data: { mensagem: 'a'.repeat(501) } });

    expect(resposta.status()).toBe(400);
    expect((await resposta.json()).erro).toContain('500');
  });

  test('CT-API05 - JSON inválido retorna 400', async ({ request }) => {
    const resposta = await request.post('/chat', {
      headers: { 'Content-Type': 'application/json' },
      data: Buffer.from('{isto não é json'),
    });

    expect(resposta.status()).toBe(400);
    expect(await resposta.json()).toEqual({ erro: 'JSON inválido' });
  });

  test('CT-API06 - Rota inexistente retorna 404', async ({ request }) => {
    const resposta = await request.get('/rota-que-nao-existe');

    expect(resposta.status()).toBe(404);
  });

  test('CT-API07 - Pergunta válida retorna 200 com resposta em texto', async ({ request }) => {
    const resposta = await request.post('/chat', {
      data: { mensagem: 'Quais formas de pagamento vocês aceitam?' },
      timeout: 60_000,
    });

    expect(resposta.status()).toBe(200);
    const corpo = await resposta.json();
    expect(typeof corpo.resposta).toBe('string');
    expect(corpo.resposta.length).toBeGreaterThan(0);
  });
});
