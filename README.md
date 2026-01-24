# 🚀 Desafio Técnico – Backend PIX

## 📌 Contexto

Este projeto simula um serviço backend responsável por consultar participantes do **PIX** a partir de **dados públicos do Banco Central do Brasil (BCB)**.

Durante a operação, foi identificado um **incidente intermitente em produção**, no qual **ISPBs válidos retornavam HTTP 404**, mesmo constando na base oficial do BCB.

Este documento descreve o **diagnóstico do problema**, a **causa raiz**, e as **decisões técnicas adotadas** para correção e evolução do serviço.

---

## 🐞 Diagnóstico do Problema

### 🔴 Causa Raiz – Comparação direta de ISPB sem normalização

No código original, o ISPB recebido pela rota é comparado diretamente com o valor retornado pela fonte do BCB:

```js
const participant = cache.find((p) => p.ispb === ispb);
```

Entretanto, a fonte pública do Banco Central **não possui contrato estável de formato**, podendo retornar o campo `ispb` de diferentes formas:

- String com espaços (`"12345678 "`)
- Valor numérico (`12345678`)
- String sem padding (`"1234567"`)

Como o parâmetro da rota sempre chega como **string**, a comparação estrita (`===`) falha em determinados cenários, mesmo quando o ISPB é válido.

📌 **Resultado:** o participante existe na base, mas não é encontrado, gerando retorno **404 intermitente**.

---

## 🌪️ Por que o erro é intermitente?

Durante a investigação, foi identificado também que a **URL da fonte pública do BCB utilizada pelo serviço não está mais disponível**, passando a retornar **HTTP 404** de forma consistente.

Nos ambientes onde o serviço **continua respondendo corretamente para alguns ISPBs**, isso ocorre porque os dados foram carregados **antes da indisponibilidade da URL** e permaneceram armazenados em cache.

Como o cache não possui TTL, esses dados antigos continuam sendo utilizados indefinidamente, mascarando a falha da dependência externa.

O erro não depende apenas do código, mas do **payload retornado pelo BCB no momento da requisição**. Como a fonte não garante estabilidade de formato, o mesmo ISPB pode ser retornado de maneiras diferentes em chamadas distintas, fazendo com que o problema apareça ou desapareça sem qualquer alteração no serviço.

---

## 🧊 Problema adicional – Cache global sem TTL

```js
let cache = null;
```

O serviço utiliza um cache global sem qualquer política de expiração (TTL), o que gera os seguintes problemas:

1. **Cache eterno**: dados inconsistentes ou incompletos permanecem indefinidamente
2. **Amplificação do erro**: se o cache for populado com dados malformados, o erro persiste até o restart da aplicação
3. **Sintoma clássico de produção**: reiniciar o serviço aparenta “resolver” temporariamente o problema

Esse comportamento contribui diretamente para a percepção de erro intermitente em produção.

---

## ⚠️ Outras falhas identificadas

### 🔸 Ausência de tratamento de erros na integração externa

- Sem timeout
- Sem retry
- Sem validação de integridade do payload

Qualquer falha parcial do BCB pode resultar em cache inválido ou comportamento inesperado.

### 🔸 Logs insuficientes

Não há logs que permitam identificar:

- Status da chamada ao BCB
- Quantidade de participantes carregados
- ISPBs disponíveis no cache

Isso torna o diagnóstico em produção significativamente mais difícil, resultando em **logs inconclusivos**.

---

## 🏗 Diretrizes da Arquitetura e Decisões Técnicas

Para resolver os problemas diagnosticados e atender aos requisitos de alta disponibilidade, a arquitetura foi refatorada focando em três pilares: Resiliência, Performance e Observabilidade.

### 🛡️ Resiliência e Tolerância a Falhas

1. Circuit Breaker: Protege a aplicação contra falhas em cascata.

- **Problema:** Se a API do BCB cair ou ficar lenta, requisições simultâneas podem travar nossa aplicação aguardando timeouts.
- **Solução:** O Circuit Breaker monitora as falhas. Se um limite de erros for atingido, o circuito "abre" e a aplicação passa a rejeitar imediatamente novas requisições com erro `503 Service Unavailable`, sem nem tentar contatar o BCB.
- **Recuperação:** Após um tempo, o circuito entra em estado "meio-aberto" (Half-Open), permitindo uma requisição de teste. Se for bem-sucedida, o fluxo normal é restaurado.

2. Retry & Timeout:

- Implementamos uma política de Timeout (3s) para evitar que requisições fiquem penduradas indefinidamente.
- Retries Automáticos: O sistema tenta reconectar brevemente em caso de instabilidades passageiras (network blips) antes de falhar a requisição.

3. Validação Rígida (Fail-Fast):

- O payload do BCB agora é validado via DTOs. Se o formato estiver incorreto, o serviço rejeita os dados em vez de cachear lixo.

### 🚀 Performance: Caching com TTL (Time-to-Live)

Dado que a lista de participantes do PIX não muda a cada segundo, implementamos uma estratégia de Cache em Memória com TTL para reduzir a latência e o consumo de rede.

- **Funcionamento:**
  1.  A primeira requisição busca os dados no BCB e os armazena em memória.
  2.  As requisições subsequentes são servidas instantaneamente a partir deste cache.
  3.  **TTL (Time-to-Live):** O cache possui um tempo de vida definido. Após expirar, a próxima requisição forçará uma nova busca atualizada no BCB, garantindo que os dados não fiquem obsoletos para sempre.
- **Benefício:** Redução drástica no tempo de resposta (de ~300ms para ~1ms) para o usuário final.

### 👁️ Observabilidade

- Logs Estruturados: Substituímos os console.log por um Logger estruturado (JSON). Isso permite fácil ingestão em ferramentas como Datadog, ELK ou CloudWatch, registrando erros críticos com stack traces e metadados contextuais.

### 📚 Documentação: Swagger UI (OpenAPI)

A API segue a especificação **OpenAPI 3.0** e conta com uma interface interativa gerada automaticamente.

- Isso permite que desenvolvedores e avaliadores entendam os endpoints, vejam os esquemas de dados (DTOs) e testem as requisições diretamente pelo navegador, sem necessidade de ferramentas externas como Postman.

---

## 📖 Como Acessar a Documentação

Com a aplicação rodando, acesse a documentação interativa em: `http://localhost:3000/docs`

## ✅ Checklist de Entregas

Após a aplicação das correções:

- Diagnóstico: Causa raiz identificada e documentada.
- Correção do Bug: Normalização de ISPB implementada.
- Qualidade: Testes unitários e de integração adicionados.
- Resiliência: Circuit Breaker, Retry e Timeout implementados.
- Performance: Cache com TTL adicionado.
- Monitoramento: Logs estruturados implementados.
- Documentação: Swagger/OpenAPI configurado.

---

🚀 **Este projeto foi desenvolvido com foco em resiliência, clareza técnica e práticas reais de produção em sistemas financeiros.**
