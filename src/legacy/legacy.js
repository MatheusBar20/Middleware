const express = require("express");
const bodyParser = require("body-parser");
const xml2js = require("xml2js");
const CryptoJS = require("crypto-js");

const app = express();
app.use(bodyParser.text({ type: "application/xml" }));

const SECRET_KEY = "MINHA_CHAVE_SECRETA_123";

function decrypt(cipher) {
    try {
        const bytes = CryptoJS.AES.decrypt(cipher, SECRET_KEY);
        const decrypted = bytes.toString(CryptoJS.enc.Utf8);
        return decrypted || cipher; // Retorna original se falhar
    } catch (error) {
        console.log("Erro na descriptografia:", error.message);
        return cipher; // Retorna o valor original
    }
}

// Banco de dados em memória
let clientes = {};
let contadorID = 1;

// ======================
// Cadastro
// ======================
app.post("/legado/cadastrar", (req, res) => {
    console.log("Legado recebeu cadastro:", req.body.substring(0, 200) + "...");
    
    if (!req.body || req.body.trim() === "") {
        return res.status(400).send('<Resposta><erro>XML vazio</erro></Resposta>');
    }

    xml2js.parseString(req.body, (err, json) => {
        if (err) {
            console.error("Erro ao parsear XML:", err.message);
            return res.status(400).send('<Resposta><erro>XML malformado</erro></Resposta>');
        }

        // Verifica se a estrutura está correta
        if (!json.Cliente || !json.Cliente.Nome || !json.Cliente.Email || !json.Cliente.CPF) {
            console.log("Estrutura JSON recebida:", JSON.stringify(json, null, 2));
            return res.status(400).send('<Resposta><erro>Estrutura XML inválida</erro></Resposta>');
        }

        try {
            const c = json.Cliente;
            const id = contadorID++;
            
            // Tenta descriptografar o CPF (pode já vir criptografado)
            const cpfRecebido = Array.isArray(c.CPF) ? c.CPF[0] : c.CPF;
            let cpfDescriptografado;
            
            try {
                cpfDescriptografado = decrypt(cpfRecebido);
            } catch (decryptError) {
                // Se falhar na descriptografia, usa o valor original
                cpfDescriptografado = cpfRecebido;
            }

            clientes[id] = {
                Nome: Array.isArray(c.Nome) ? c.Nome[0] : c.Nome,
                Email: Array.isArray(c.Email) ? c.Email[0] : c.Email,
                CPF: cpfDescriptografado
            };

            console.log(`Cliente cadastrado com ID: ${id}`, clientes[id]);

            res.set("Content-Type", "application/xml");
            res.send(`<Resposta><id>${id}</id><status>sucesso</status></Resposta>`);
            
        } catch (error) {
            console.error("Erro no processamento:", error);
            res.status(500).send('<Resposta><erro>Erro interno no legado</erro></Resposta>');
        }
    });
});

// ======================
// Consulta
// ======================
app.post("/legado/consultar", (req, res) => {
    console.log("Legado recebeu consulta:", req.body);
    
    if (!req.body || req.body.trim() === "") {
        return res.status(400).send('<Resposta><erro>XML vazio</erro></Resposta>');
    }

    xml2js.parseString(req.body, (err, json) => {
        if (err) {
            console.error("Erro ao parsear XML:", err.message);
            return res.status(400).send('<Resposta><erro>XML malformado</erro></Resposta>');
        }

        // Verifica se a estrutura está correta
        if (!json.Consulta || !json.Consulta.ID) {
            console.log("Estrutura JSON recebida:", JSON.stringify(json, null, 2));
            return res.status(400).send('<Resposta><erro>Estrutura de consulta inválida</erro></Resposta>');
        }

        try {
            const id = Array.isArray(json.Consulta.ID) ? json.Consulta.ID[0] : json.Consulta.ID;
            const c = clientes[id];

            if (!c) {
                return res.status(404).send('<Resposta><erro>Cliente não encontrado</erro></Resposta>');
            }

            // Criptografa o CPF para retorno
            const cpfCriptografado = CryptoJS.AES.encrypt(c.CPF, SECRET_KEY).toString();

            const xml = `
                <Cliente>
                    <Nome>${c.Nome}</Nome>
                    <Email>${c.Email}</Email>
                    <CPF>${cpfCriptografado}</CPF>
                </Cliente>
            `;

            console.log(`Retornando cliente ID: ${id}`);

            res.set("Content-Type", "application/xml");
            res.send(xml);
            
        } catch (error) {
            console.error("Erro na consulta:", error);
            res.status(500).send('<Resposta><erro>Erro interno no legado</erro></Resposta>');
        }
    });
});

// Rota para verificar se o legado está rodando
app.get("/", (req, res) => {
    res.send(`
        <html>
            <head><title>Sistema Legado</title></head>
            <body>
                <h1>Sistema Legado Simulado</h1>
                <p>Rodando na porta 5000</p>
                <p>Clientes cadastrados: ${Object.keys(clientes).length}</p>
                <ul>
                    ${Object.keys(clientes).map(id => 
                        `<li>ID ${id}: ${clientes[id].Nome} (${clientes[id].Email})</li>`
                    ).join('')}
                </ul>
            </body>
        </html>
    `);
});

app.listen(5000, () => {
    console.log("✅ Sistema legado rodando na porta 5000...");
    console.log("📡 Disponível em: http://localhost:5000");
});