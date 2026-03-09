// userController.js
const supabase = require('../config/supabase');

exports.updateMyProfile = async (req, res) => {
    const myUserId = req.user.userId; 
    const { first_name, last_name, phone_number, avatar_url } = req.body;

    console.log('Update Profile - User ID:', myUserId);
    console.log('Payload:', { first_name, last_name, phone_number, hasAvatar: !!avatar_url });

    try {
        const { data, error } = await supabase
            .from('Users')
            .update({ first_name, last_name, phone_number, avatar_url })
            .eq('user_id', myUserId)
            .select()
            .single();

        if (error) throw error;

        const { error: logError } = await supabase.from('Action_Logs').insert([{
            editor_id: myUserId,
            target_id: myUserId,
            action_detail: 'ผู้ใช้แก้ไขข้อมูลส่วนตัวหรือรูปโปรไฟล์ด้วยตนเอง'
        }]);

        if (logError) console.error('Action_Logs Error:', logError.message);

        console.log('Update Profile Success - User ID:', myUserId);
        res.json({ message: 'อัปเดตโปรไฟล์สำเร็จ', data });
    } catch (error) {
        console.error('Update Profile Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.updateUserByAdmin = async (req, res) => {
    const adminId = req.user.userId; 
    const targetUserId = req.params.id; 
    const { first_name, last_name, phone_number, avatar_url, role } = req.body;

    console.log('Admin Action - Admin ID:', adminId, '| Target User ID:', targetUserId);
    console.log('Update Data:', { first_name, last_name, role });

    try {
        const { data, error } = await supabase
            .from('Users')
            .update({ first_name, last_name, phone_number, avatar_url, role })
            .eq('user_id', targetUserId)
            .select()
            .single();

        if (error) throw error;

        const { error: logError } = await supabase.from('Action_Logs').insert([{
            editor_id: adminId,
            target_id: targetUserId,
            action_detail: `Admin แก้ไขข้อมูลผู้ใช้ (เปลี่ยนข้อมูลหรือ Role)`
        }]);

        if (logError) console.error('Action_Logs Error:', logError.message);

        console.log('Admin Update Success - Target User ID:', targetUserId);
        res.json({ message: 'Admin แก้ไขข้อมูลผู้ใช้สำเร็จ', data });
    } catch (error) {
        console.error('Admin Update Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.getMyProfile = async (req, res) => {
    const myUserId = req.user.userId; 
    console.log('Get Profile - User ID:', myUserId);

    try {
        const { data, error } = await supabase
            .from('Users')
            .select('user_id, email, first_name, last_name, phone_number, role, avatar_url, created_at') 
            .eq('user_id', myUserId)
            .single();

        if (error) throw error;

        res.json({ data });
    } catch (error) {
        console.error('Get Profile Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};