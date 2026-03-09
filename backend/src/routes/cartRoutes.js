// cartRoutes.js
const express = require('express');
const router = express.Router();
// 🌟 ตรวจสอบบรรทัดนี้: ต้องมีชื่อ updateCartItem เพิ่มเข้ามาด้วยครับ
const { addToCart, getCart, removeFromCart, updateCartItem } = require('../controllers/cartController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.post('/', addToCart);
router.get('/', getCart);
router.delete('/:id', removeFromCart);
router.put('/:id', updateCartItem); // 👈 นี่คือบรรทัดที่ 11 ที่ทำให้เครื่องระเบิดเมื่อกี้ครับ

module.exports = router;