const CryptoJS = require("crypto-js");

// Em produção, use variáveis de ambiente!
const SECRET_KEY = process.env.ENCRYPTION_KEY || "MINHA_CHAVE_SECRETA_123";
const ALGORITHM = "AES";

function encrypt(text) {
    if (!text) return text;
    return CryptoJS.AES.encrypt(text.toString(), SECRET_KEY).toString();
}

function decrypt(cipher) {
    if (!cipher) return cipher;
    try {
        const bytes = CryptoJS.AES.decrypt(cipher, SECRET_KEY);
        return bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
        console.error("Erro na descriptografia:", error);
        throw new Error("Falha ao descriptografar dados");
    }
}

function encryptSensitiveFields(data, fields = ['cpf', 'senha', 'rg']) {
    const encryptedData = { ...data };
    
    fields.forEach(field => {
        if (encryptedData[field]) {
            encryptedData[field] = encrypt(encryptedData[field]);
        }
    });
    
    return encryptedData;
}

function decryptSensitiveFields(data, fields = ['cpf', 'senha', 'rg']) {
    const decryptedData = { ...data };
    
    fields.forEach(field => {
        if (decryptedData[field]) {
            decryptedData[field] = decrypt(decryptedData[field]);
        }
    });
    
    return decryptedData;
}

module.exports = {
    encrypt,
    decrypt,
    encryptSensitiveFields,
    decryptSensitiveFields,
    ALGORITHM
};