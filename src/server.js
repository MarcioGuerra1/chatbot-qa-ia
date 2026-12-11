// =====================================================================
// SERVIDOR DO CHATBOT
// ---------------------------------------------------------------------
// - GET  /      -> abre a página do chat (public/index.html)
// - POST /chat  -> recebe { "mensagem": "..." } e devolve { "resposta": "..." }
//
// A IA roda no seu computador pelo Ollama (http://localhost:11434).
// Não usa nenhuma biblioteca extra: só o que já vem no Node.js 20+.
// =====================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const { REGRAS_DO_ATENDENTE } = require('./regras');

// Configurações (podem ser trocadas por variáveis de ambiente)
const PORTA = process.env.PORTA || 3000;
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const MODELO = process.env.MODELO || 'llama3.2';
const LIMITE_CARACTERES = 500;

// Envia a pergunta para a IA e devolve o texto da resposta
async function perguntarParaIA(mensagem) {
  const resposta = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODELO,
      stream: false, // queremos a resposta inteira de uma vez
      messages: [
        { role: 'system', content: REGRAS_DO_ATENDENTE },
        { role: 'user', content: mensagem },
      ],
    }),
  });

  if (!resposta.ok) {
    throw new Error(`O Ollama respondeu com status ${resposta.status}`);
  }

  const dados = await resposta.json();
  return dados.message.content;
}

// Lê o corpo (body) da requisição
function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let corpo = '';
    req.on('data', (pedaco) => {
      corpo += pedaco;
      if (corpo.length > 100_000) req.destroy(); // proteção contra corpo gigante
    });
    req.on('end', () => resolve(corpo));
    req.on('error', reject);
  });
}

// Responde em JSON
function enviarJson(res, status, objeto) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(objeto));
}

const servidor = http.createServer(async (req, res) => {
  // 1) Página do chat
  if (req.method === 'GET' && req.url === '/') {
    const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }

  // 2) API do chat
  if (req.method === 'POST' && req.url === '/chat') {
    let mensagem;
    try {
      mensagem = JSON.parse(await lerCorpo(req)).mensagem;
    } catch {
      return enviarJson(res, 400, { erro: 'JSON inválido' });
    }

    // Validações (estas são testadas nos testes de API!)
    if (typeof mensagem !== 'string' || mensagem.trim() === '') {
      return enviarJson(res, 400, { erro: 'A mensagem não pode ser vazia' });
    }
    if (mensagem.length > LIMITE_CARACTERES) {
      return enviarJson(res, 400, {
        erro: `A mensagem pode ter no máximo ${LIMITE_CARACTERES} caracteres`,
      });
    }

    try {
      const inicio = Date.now();
      const texto = await perguntarParaIA(mensagem.trim());
      return enviarJson(res, 200, { resposta: texto, tempoMs: Date.now() - inicio });
    } catch (erro) {
      console.error(erro);
      return enviarJson(res, 502, {
        erro: 'Não foi possível falar com a IA. O Ollama está aberto?',
      });
    }
  }

  // 3) Qualquer outra rota
  enviarJson(res, 404, { erro: 'Rota não encontrada' });
});

servidor.listen(PORTA, () => {
  console.log(`Chatbot rodando em http://localhost:${PORTA} (modelo: ${MODELO})`);
});
