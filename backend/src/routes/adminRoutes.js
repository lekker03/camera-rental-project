const express = require('express');
const router = express.Router();
const { getAllOrders, confirmPickup, confirmReturn } = require('../controllers/adminController');
const { verifyToken } = require('../middlewares/authMiddleware');

// ดึงรายการทั้งหมด
router.get('/orders', verifyToken, getAllOrders);

// ยืนยันการรับของ (ใช้ตอนลูกค้ามาที่ร้าน)
router.put('/orders/pickup/:order_id', verifyToken, confirmPickup);

// ยืนยันการคืนของ (ใช้ตอนลูกค้าเอากล้องมาคืน)
router.put('/orders/return/:order_id', verifyToken, confirmReturn);

module.exports = router;