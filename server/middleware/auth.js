const jwt = require('jsonwebtoken');

const authenticateToken = async (req, res, next) =>{
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Avtentikacijski žeton je zahtevan'
        });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.username = decoded.username;
        next();
    } catch (err){
        console.log("Auth Middleware error: "+err)
        return res.status(401).json({
            message: 'Neveljaven ali potečen žeton'
        });
    }
}

module.exports = authenticateToken;