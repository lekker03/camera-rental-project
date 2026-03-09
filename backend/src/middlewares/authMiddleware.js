// authMiddleware.js
const jwt = require('jsonwebtoken');

// 1. เช็คว่า Login หรือยัง
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.warn('Auth Middleware: No Token provided');
        return res.status(401).json({ message: 'ไม่พบ Token กรุณาเข้าสู่ระบบ' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // จะได้ { userId, role } ตามที่เราแนบไปตอน Login
        
        // Log สั้นๆ แค่บรรทัดเดียว เพื่อให้รู้ว่าใครกำลังเข้าถึง API
        console.log(`[Auth] Verified User ID: ${decoded.userId} | Role: ${decoded.role}`);
        
        next();
    } catch (error) {
        console.error('[Auth] Token Verification Failed:', error.message);
        return res.status(401).json({ message: 'Token ไม่ถูกต้อง หรือหมดอายุ' });
    }
};

// 2. เช็คว่าเป็น Admin หรือไม่
const requireAdmin = (req, res, next) => {
    if (!req.user) {
        console.error('[Admin Auth] Check Failed: req.user is undefined');
        return res.status(401).json({ message: 'ไม่ได้รับอนุญาต' });
    }

    if (req.user.role !== 'admin') {
        console.warn(`[Admin Auth] Denied for User ID: ${req.user.userId}`);
        return res.status(403).json({ message: 'ไม่มีสิทธิ์เข้าถึง เฉพาะผู้ดูแลระบบเท่านั้น' });
    }

    console.log(`[Admin Auth] Granted for User ID: ${req.user.userId}`);
    next();
};

module.exports = { verifyToken, requireAdmin };