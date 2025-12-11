const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");
const xml2js = require('xml2js');

const app = express();
app.use(bodyParser.json());

// ======================
//  CRIPTOGRAFIA AES
// ======================
const SECRET_KEY = "MINHA_CHAVE_SECRETA_123";
const CryptoJS = require("crypto-js");

function encrypt(text) {
    return CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
}

function decrypt(cipher) {
    const bytes = CryptoJS.AES.decrypt(cipher, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
}

// ======================
//  Autenticação via Token simples
// ======================
function authenticate(req, res, next) {
    const token = req.headers["authorization"];
    if (!token || token !== "Bearer meu-token-api") {
        return res.status(401).json({ erro: "Token inválido" });
    }
    next();
}

// ======================
//  Rotas Públicas (sem autenticação)
// ======================
app.get("/", (req, res) => {
    res.json({
        nome: "Middleware API",
        descricao: "API intermediária entre clientes externos e sistema legado",
        endpoints: [
            {
                metodo: "POST",
                rota: "/api/clientes",
                descricao: "Cadastra um novo cliente",
                autenticacao: "Bearer Token obrigatório"
            },
            {
                metodo: "GET",
                rota: "/api/clientes/:id",
                descricao: "Consulta dados de um cliente",
                autenticacao: "Bearer Token obrigatório"
            }
        ],
        autenticacao: "Use: Authorization: Bearer meu-token-api"
    });
});

app.get("/health", (req, res) => {
    res.json({
        status: "online",
        timestamp: new Date().toISOString(),
        service: "middleware-api",
        version: "1.0.0"
    });
});

// ======================
//  Rotas Protegidas (com autenticação)
// ======================

// POST /api/clientes
app.post("/api/clientes", authenticate, async (req, res) => {
    const { nome, email, cpf } = req.body;

    if (!nome || !email || !cpf) {
        return res.status(400).json({ erro: "Campos obrigatórios faltando" });
    }

    const cpfCriptografado = encrypt(cpf);

    const xmlBuilder = new xml2js.Builder();
    const xml = xmlBuilder.buildObject({
        Cliente: {
            Nome: nome,
            Email: email,
            CPF: cpfCriptografado
        }
    });

    try {
        const resposta = await axios.post(
            "http://localhost:5000/legado/cadastrar",
            xml,
            { headers: { "Content-Type": "application/xml" } }
        );

        // Parse da resposta XML do legado
        const parser = new xml2js.Parser();
        parser.parseString(resposta.data, (err, result) => {
            if (err) {
                return res.status(500).json({ erro: "Erro ao processar resposta do legado" });
            }
            
            return res.json({
                mensagem: "Cliente cadastrado com sucesso",
                id: result.Resposta?.id || "ID não retornado"
            });
        });

    } catch (e) {
        console.error("Erro:", e.message);
        return res.status(500).json({ erro: "Erro ao comunicar com o legado: " + e.message });
    }
});

// GET /api/clientes/{id}
app.get("/api/clientes/:id", authenticate, async (req, res) => {
    const id = req.params.id;

    const xmlReq = `<Consulta><ID>${id}</ID></Consulta>`;

    try {
        const resposta = await axios.post(
            "http://localhost:5000/legado/consultar",
            xmlReq,
            { headers: { "Content-Type": "application/xml" } }
        );

        // Converte XML → JSON
        const parser = new xml2js.Parser();
        parser.parseString(resposta.data, (err, json) => {
            if (err) {
                return res.status(500).json({ erro: "Erro ao processar resposta XML" });
            }

            if (!json.Cliente) {
                return res.status(404).json({ erro: "Cliente não encontrado" });
            }

            const dados = json.Cliente;
            const cpfDescriptografado = decrypt(dados.CPF[0]);

            return res.json({
                id,
                nome: dados.Nome[0],
                email: dados.Email[0],
                cpf: cpfDescriptografado
            });
        });

    } catch (e) {
        console.error("Erro:", e.message);
        return res.status(500).json({ erro: "Erro ao consultar legado: " + e.message });
    }
});

app.listen(3000, () =>
    console.log("Middleware rodando na porta 3000...")
);