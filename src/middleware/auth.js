const API_TOKENS = new Set([
    'meu-token-api',
    'token-teste-123',
    // Adicione mais tokens conforme necessário
]);

function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
        return res.status(401).json({
            erro: "Token não fornecido",
            mensagem: "Use: Authorization: Bearer <seu-token>"
        });
    }

    const parts = authHeader.split(' ');
    
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({
            erro: "Formato do token inválido",
            mensagem: "Formato correto: Bearer <token>"
        });
    }

    const token = parts[1];
    
    if (!API_TOKENS.has(token)) {
        return res.status(401).json({ 
            erro: "Token inválido ou expirado" 
        });
    }

    // Token válido - prosseguir
    req.userToken = token;
    next();
}

// Middleware para registrar requisições
function logRequest(req, res, next) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
}

module.exports = {
    authenticate,
    logRequest
};