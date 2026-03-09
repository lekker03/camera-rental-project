// authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

exports.register = async (req, res) => {
    const { email, password, first_name, last_name, phone_number } = req.body;
    console.log(`Register Attempt - Email: ${email}`);
    
    if (!email || !password || !first_name || !last_name || !phone_number) {
        console.warn('Register Failed: Missing required fields');
        return res.status(400).json({ message: "กรุณากรอกข้อมูลให้ครบถ้วน (รวมถึงนามสกุลและเบอร์โทรศัพท์)" });
    }

    try {
        const { data: existingUser } = await supabase.from("Users").select("email").eq("email", email).maybeSingle();
        
        if (existingUser) {
            console.warn(`Register Failed: Email ${email} already exists`);
            return res.status(409).json({ message: "อีเมลนี้มีผู้ใช้งานแล้ว" });
        }

        const password_hash = await bcrypt.hash(password, 10);

        const { data: user, error } = await supabase
            .from("Users")
            .insert([{ 
                email, 
                password_hash, 
                first_name, 
                last_name, 
                phone_number, 
                role: 'customer' 
            }])
            .select()
            .single();

        if (error) throw error;
        
        console.log(`Register Success - New User ID: ${user.user_id}`);

        const token = jwt.sign({ userId: user.user_id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
        
        res.status(201).json({ message: "สมัครสมาชิกสำเร็จ", token });
    } catch (error) {
        console.error('Register Error:', error.message);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    console.log(`Login Attempt - Email: ${email}`);

    if (!email || !password) {
        console.warn('Login Failed: Missing email or password');
        return res.status(400).json({ message: "กรุณากรอกอีเมลและรหัสผ่าน" });
    }

    try {
        const { data: user, error } = await supabase.from("Users").select("*").eq("email", email).maybeSingle();
        
        if (error) throw error;
        
        if (!user) {
            console.warn('Login Failed: User not found');
            return res.status(401).json({ message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });
        }

        const validPassword = await bcrypt.compare(password, user.password_hash);
        
        if (!validPassword) {
            console.warn('Login Failed: Invalid password');
            return res.status(401).json({ message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });
        }

        console.log(`Login Success - User ID: ${user.user_id} | Role: ${user.role}`);

        const token = jwt.sign({ userId: user.user_id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
        
        res.json({ message: "เข้าสู่ระบบสำเร็จ", token });
    } catch (error) {
        console.error('Login Error:', error.message);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};