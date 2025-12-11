const xml2js = require('xml2js');

const builder = new xml2js.Builder({
    xmldec: { version: '1.0', encoding: 'UTF-8' },
    renderOpts: { pretty: true, indent: '  ' }
});

function jsonToXml(obj, rootName = 'root') {
    try {
        const xmlObj = {};
        xmlObj[rootName] = obj;
        return builder.buildObject(xmlObj);
    } catch (error) {
        throw new Error(`Erro ao converter JSON para XML: ${error.message}`);
    }
}

async function xmlToJson(xmlString) {
    return new Promise((resolve, reject) => {
        const parser = new xml2js.Parser({
            explicitArray: false,
            mergeAttrs: true
        });
        
        parser.parseString(xmlString, (err, result) => {
            if (err) {
                reject(new Error(`Erro ao converter XML para JSON: ${err.message}`));
            } else {
                resolve(result);
            }
        });
    });
}

// Templates XML pré-definidos
const xmlTemplates = {
    cadastroCliente: (dados) => ({
        Cliente: {
            Nome: dados.nome,
            Email: dados.email,
            CPF: dados.cpf, // Já deve vir criptografado
            DataCadastro: new Date().toISOString()
        }
    }),
    
    consultaCliente: (id) => ({
        Consulta: {
            ID: id,
            Tipo: 'CLIENTE',
            Timestamp: new Date().toISOString()
        }
    }),
    
    respostaSucesso: (id) => ({
        Resposta: {
            Status: 'SUCESSO',
            ID: id,
            Mensagem: 'Operação realizada com sucesso'
        }
    }),
    
    respostaErro: (mensagem) => ({
        Resposta: {
            Status: 'ERRO',
            Mensagem: mensagem
        }
    })
};

module.exports = {
    jsonToXml,
    xmlToJson,
    xmlTemplates
};