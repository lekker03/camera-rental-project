const express = require('express');
const router = express.Router();

// นำเข้า Controller ให้ครบ 5 ฟังก์ชัน (รวมบรรทัดที่ซ้ำกันให้เหลือบรรทัดเดียว)
const { 
    getAllCameras, 
    getCameraDetails, 
    createCamera, 
    updateCamera, 
    deleteCamera 
} = require('../controllers/cameraController');

// นำเข้า Middleware สำหรับตรวจสอบสิทธิ์ Admin
const { verifyToken, requireAdmin } = require('../middlewares/authMiddleware');

// ==========================================
// 🟢 โซนของลูกค้าทั่วไป (Public Routes)
// ==========================================
router.get('/', getAllCameras);          // ดูรายการกล้องทั้งหมด
router.get('/:id', getCameraDetails);    // ดูรายละเอียดกล้องตัวนั้นๆ (พร้อมเช็คคิว)

// ==========================================
// โซนของแอดมินเท่านั้น (Admin Routes)
// ==========================================
router.post('/', verifyToken, requireAdmin, createCamera);       // เพิ่มกล้องใหม่
router.put('/:id', verifyToken, requireAdmin, updateCamera);     // แก้ไขข้อมูลกล้อง
router.delete('/:id', verifyToken, requireAdmin, deleteCamera);  // ลบกล้อง

module.exports = router;