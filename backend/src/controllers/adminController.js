// adminController.js
const supabase = require('../config/supabase');

// 1. ดึงรายการคำสั่งเช่าทั้งหมดมาดู (สำหรับหน้า Admin)
exports.getAllOrders = async (req, res) => {
    console.log('Admin Action: Get All Orders');
    try {
        const { data, error } = await supabase
            .from('Orders')
            .select(`
                *,
                Users (first_name, last_name, phone_number),
                Order_Items (
                    *,
                    Cameras (brand, model)
                )
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;

        console.log(`Get All Orders Success - Fetched ${data ? data.length : 0} items`);
        res.json({ data });
    } catch (error) {
        console.error('Get All Orders Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

// 2. ฟังก์ชันเมื่อลูกค้ามาถึงร้าน: ยืนยันการรับกล้อง (Confirm Pickup)
exports.confirmPickup = async (req, res) => {
    const { order_id } = req.params;
    console.log(`Confirm Pickup - Order ID: ${order_id}`);

    try {
        const { data, error } = await supabase
            .from('Orders')
            .update({ 
                order_status: 'picked_up' // เปลี่ยนสถานะเป็น รับของแล้ว (ไม่มี pickup_at แล้ว)
            })
            .eq('order_id', order_id)
            .select();

        if (error) throw error;

        console.log(`Confirm Pickup Success - Order ID: ${order_id}`);
        res.json({ message: 'เปลี่ยนสถานะเป็น: รับของแล้ว', data });
    } catch (error) {
        console.error('Confirm Pickup Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

// 3. ฟังก์ชันเมื่อลูกค้านำของมาคืน: ยืนยันการคืนกล้อง (Confirm Return)
exports.confirmReturn = async (req, res) => {
    const { order_id } = req.params;
    console.log(`Confirm Return - Order ID: ${order_id}`);

    try {
        const { data, error } = await supabase
            .from('Orders')
            .update({ 
                order_status: 'returned' // เปลี่ยนสถานะเป็น คืนของแล้ว (ไม่มี return_at แล้ว)
            })
            .eq('order_id', order_id)
            .select();

        if (error) throw error;

        console.log(`Confirm Return Success - Order ID: ${order_id}`);
        res.json({ message: 'เปลี่ยนสถานะเป็น: คืนของแล้ว', data });
    } catch (error) {
        console.error('Confirm Return Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};