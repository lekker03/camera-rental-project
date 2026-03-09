//orderRoutes.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const { checkout, getOrderHistory, getAllOrdersAdmin, updateOrderStatus, deleteOrderAdmin } = require('../controllers/orderController');
const { verifyToken } = require('../middlewares/authMiddleware');

// 1. ตั้งค่าการเก็บไฟล์ไว้ใน Memory (RAM) ชั่วคราวก่อนส่งไป Supabase Storage
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } // จำกัดขนาดไฟล์ไม่เกิน 5MB
});

// 2. ใช้ middleware ตรวจสอบ Token สำหรับทุก Route ในไฟล์นี้
router.use(verifyToken);

// 3. Route สำหรับการสั่งเช่าพร้อมอัปโหลดสลิป
router.post('/checkout', upload.single('slip'), checkout);

// 4. Route สำหรับดึงประวัติการเช่าของผู้ใช้
router.get('/history', getOrderHistory);
// โซนของ Admin (รับรองว่า Route เหล่านี้อยู่ใต้ verifyToken นะครับ)
router.get('/admin/all', getAllOrdersAdmin);
router.put('/admin/:id/status', updateOrderStatus);
router.delete('/admin/:id', deleteOrderAdmin);

module.exports = router;