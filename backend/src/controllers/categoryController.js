const supabase = require('../config/supabase');

exports.createCategory = async (req, res) => {
    const { category_name } = req.body;
    console.log(`[Admin Action] Create Category: ${category_name}`);

    if (!category_name) {
        console.warn('[Error] Missing category_name');
        return res.status(400).json({ error: "กรุณาระบุชื่อประเภทกล้อง (category_name)" });
    }

    try {
        const { data, error } = await supabase
            .from('Categories')
            .insert([{ category_name }])
            .select();

        if (error) throw error;
        
        console.log(`[Success] Category created ID: ${data[0].category_id}`);
        res.status(201).json({ message: 'เพิ่มประเภทกล้องสำเร็จ', data });
    } catch (error) {
        console.error('[Error] Create Category:', error.message);
        res.status(500).json({ error: error.message });
    }
};