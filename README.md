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

## 🛠️ Diretrizes da Solução

As correções aplicadas no projeto seguem os seguintes princípios:

- Normalização de ISPB na entrada e na carga dos dados
- Validação de integridade do payload externo
- Tratamento de erro adequado para dependência externa
- Testes unitários e de integração
- Código organizado e resiliente para ambiente de produção
- Cache com TTL

---

## ✅ Resultado Esperado

Após a aplicação das correções:

- ISPBs válidos deixam de retornar 404
- O comportamento intermitente é eliminado
- O serviço se torna resiliente a falhas da fonte pública
- O diagnóstico de incidentes futuros é facilitado

---

🚀 **Este projeto foi desenvolvido com foco em resiliência, clareza técnica e práticas reais de produção em sistemas financeiros.**
