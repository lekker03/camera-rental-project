// routes/categoryRoutes.js
const express = require('express');
const router = express.Router();
const { createCategory } = require('../controllers/categoryController');
const { verifyToken, requireAdmin } = require('../middlewares/authMiddleware');

// สร้าง API สำหรับเพิ่มประเภทกล้อง (ต้องมี Token และเป็น Admin)
router.post('/', verifyToken, requireAdmin, createCategory);

module.exports = router;