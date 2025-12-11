# Middleware Criptografado – XML + REST + AES

## 🎯 Objetivo

Fornecer um middleware REST que converte JSON ↔ XML, criptografa dados sensíveis e se comunica com um sistema legado simulado.

## Descrição
Middleware desenvolvido em Node.js/Express que atua como intermediário entre clientes externos e um sistema legado que só compreende XML. Implementa criptografia AES-256 para proteção de dados sensíveis.

## 🏗 Arquitetura

 - Cliente Externo → Middleware REST → Sistema Legado XML

- Middleware converte JSON → XML

## Criptografa CPF (AES)

Envia ao legado

Recebe XML criptografado

Descriptografa

Retorna JSON

## 🚀 Tecnologias

Node.js

Express

CryptoJS (AES)

xml2js

Axios

## 🔐 Segurança

Criptografia AES-256

Token simples:

Authorization: Bearer meu-token-api


## Funcionalidades
- ✅ API RESTful com autenticação Bearer Token
- ✅ Conversão automática JSON ↔ XML
- ✅ Criptografia AES-256 de dados sensíveis (CPF)
- ✅ Validação de dados de entrada
- ✅ Tratamento de erros robusto
- ✅ Logs de requisições

## Tecnologias
- **Node.js** + **Express** - Servidor web
- **CryptoJS** - Criptografia AES
- **xml2js** - Conversão XML/JSON
- **Axios** - Comunicação HTTP

## Como Executar

### 1. Instalar dependências
```bash
npm install