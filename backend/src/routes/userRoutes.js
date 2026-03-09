const express = require('express');
const router = express.Router();

// 🌟 เพิ่ม getMyProfile เข้าไปในปีกกาตรงนี้ครับ
const { updateMyProfile, updateUserByAdmin, getMyProfile } = require('../controllers/userController');
const { verifyToken } = require('../middlewares/authMiddleware');

// ดึงข้อมูลโปรไฟล์ตัวเอง
router.get('/profile', verifyToken, getMyProfile);

// User แก้ไขตัวเอง
router.put('/profile', verifyToken, updateMyProfile);

// Admin แก้ไขคนอื่น (ในอนาคตควรเพิ่ม middleware เช็คว่าเป็น admin จริงไหม)
router.put('/admin/update/:id', verifyToken, updateUserByAdmin);

module.exports = router;