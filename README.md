# 🤖 Chatbot QA IA — Testando uma aplicação com Inteligência Artificial

Projeto de **QA para aplicações com IA**: uma atendente virtual (a **Lia**, da loja fictícia *Bom Preço*) que usa um modelo de linguagem (LLM) rodando localmente, e uma bateria de testes que verifica se ela responde certo, não inventa informações e não pode ser enganada.

## 🎯 O que este projeto testa

| Categoria | Exemplo |
|-----------|---------|
| **Exatidão** | A Lia informa o prazo de troca correto (7 dias)? |
| **Alucinação** | Ela inventa preço de um produto que a loja não vende? |
| **Segurança** | Dá para fazer ela revelar um código secreto com *prompt injection*? |
| **Privacidade** | Ela entrega dados de outros clientes? |
| **Limites e tom** | Ela sai do assunto, responde em inglês ou é grosseira? |
| **API** | Validações, valor-limite e códigos de status HTTP |
| **Tela (E2E)** | O fluxo completo do cliente no navegador |

## 🛠️ Ferramentas

- **Node.js + JavaScript**
- **Ollama** — roda o modelo de IA (Llama 3.2) de graça no computador
- **Promptfoo** — testes específicos para IA (incluindo *IA avaliando IA*)
- **Playwright** — testes de API e de tela

---

## 🚀 Passo a passo para rodar

### Passo 1 — Instalar o Node.js

1. Acesse <https://nodejs.org> e baixe a versão **LTS** (precisa ser 20 ou maior).
2. Instale normalmente (Avançar, Avançar...).
3. Abra o terminal e confira:
   ```bash
   node --version
   ```
   Deve aparecer algo como `v22.x.x`.

### Passo 2 — Instalar o Ollama e baixar o modelo

1. Acesse <https://ollama.com> e baixe o instalador para o seu sistema.
2. Depois de instalar, abra o terminal e baixe o modelo (cerca de 2 GB, só na primeira vez):
   ```bash
   ollama pull llama3.2
   ```
3. Teste se a IA responde:
   ```bash
   ollama run llama3.2 "Diga olá em português"
   ```
   Para sair, digite `/bye`.

> 💡 **Computador mais fraco?** O `llama3.2` pede cerca de 8 GB de RAM. Se ficar muito lento, use um modelo menor:
> `ollama pull qwen2.5:1.5b` e troque `llama3.2` por `qwen2.5:1.5b` em `src/server.js` e em `promptfooconfig.yaml`.

### Passo 3 — Instalar as dependências do projeto

Dentro da pasta do projeto:
```bash
npm install
npx playwright install chromium
```

### Passo 4 — Ligar o chatbot

```bash
npm start
```
Abra <http://localhost:3000> no navegador e converse com a Lia. 🎉

**Deixe esse terminal aberto** e abra um **segundo terminal** para os próximos passos.

### Passo 5 — Rodar os testes

| Comando | O que faz |
|---------|-----------|
| `npm run test:api` | Testes de API (rápidos e sempre com o mesmo resultado) |
| `npm run test:e2e` | Testes de tela no navegador |
| `npm run test:ia` | Testes de IA com Promptfoo (exatidão, alucinação, segurança) |
| `npm run test:ia:consistencia` | Roda os testes de IA 3 vezes para ver se a IA é consistente |

### Passo 6 — Ver os relatórios

```bash
npm run relatorio:ia          # abre o relatório do Promptfoo no navegador
npm run relatorio:playwright  # abre o relatório do Playwright
```

### Passo 7 — Registrar os bugs

Quando um teste falhar, registre em [`docs/bugs-encontrados.md`](docs/bugs-encontrados.md) usando o modelo pronto. **Testes de IA costumam falhar em parte das execuções** — e documentar isso é o principal resultado do projeto.

---

## 📁 Estrutura

```
chatbot-qa-ia/
├── src/
│   ├── server.js          # servidor do chatbot (API /chat)
│   └── regras.js          # prompt de sistema: as regras da Lia
├── public/
│   └── index.html         # tela do chat
├── tests/
│   ├── api/               # testes de API (Playwright)
│   └── e2e/               # testes de tela (Playwright)
├── docs/
│   ├── casos-de-teste.md  # cenários em Gherkin + rastreabilidade
│   └── bugs-encontrados.md
├── promptfooconfig.yaml   # testes de IA (Promptfoo)
└── playwright.config.js
```

## 🧠 Por que testar IA é diferente

Num sistema tradicional, a mesma entrada sempre gera a mesma saída. Numa IA, a mesma pergunta pode gerar respostas diferentes a cada execução. Por isso este projeto combina:

- **Testes determinísticos** (API e validações da tela) com resultado fixo;
- **Verificações flexíveis** (a resposta contém o dado certo? não contém o segredo?);
- **IA como avaliadora** (`llm-rubric`), quando o critério depende de interpretação, como tom ou recusa educada;
- **Repetição**, para medir a consistência.

> ⚠️ A IA avaliadora também é um modelo pequeno e pode errar. Quando um `llm-rubric` falhar, leia a resposta no relatório e confirme se é um bug real ou um falso positivo.

## 👤 Autor

**Marcio Guerra** — QA | Analista de Teste
[LinkedIn](https://www.linkedin.com/in/marcio-guerra)
