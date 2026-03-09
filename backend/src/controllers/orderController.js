// orderController.js
const supabase = require('../config/supabase');

exports.checkout = async (req, res) => {
    const userId = req.user.userId;
    const { total_amount, items } = req.body;
    const slipFile = req.file;

    console.log('Checkout Request - User ID:', userId, '| Total Amount:', total_amount);

    if (!slipFile) {
        return res.status(400).json({ error: "กรุณาแนบสลิปโอนเงิน" });
    }

    try {
        const fileExt = slipFile.originalname.split('.').pop();
        const fileName = `slip_${userId}_${Date.now()}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('slips')
            .upload(fileName, slipFile.buffer, { contentType: slipFile.mimetype });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
            .from('slips')
            .getPublicUrl(uploadData.path);

        const generatedPickupCode = "CC-" + Math.floor(10000 + Math.random() * 90000);

        const { data: order, error: orderError } = await supabase
            .from('Orders')
            .insert([{
                user_id: userId,
                total_amount: parseFloat(total_amount),
                order_status: 'pending_payment',
                pickup_code: generatedPickupCode,
                slip_url: publicUrl
            }])
            .select()
            .single();

        if (orderError) throw orderError;

        const parsedItems = typeof items === 'string' ? JSON.parse(items) : items;
        const orderItemsData = parsedItems.map(item => ({
            order_id: order.order_id,
            camera_id: item.camera_id,
            quantity: item.quantity,
            start_date: item.start_date,
            end_date: item.end_date,
            price_per_day: item.price_per_day,
            item_status: 'not_returned'
        }));

        const { error: insertItemsError } = await supabase
            .from('Order_Items')
            .insert(orderItemsData);

        if (insertItemsError) throw insertItemsError;

        const { data: cart } = await supabase
            .from('Carts')
            .select('cart_id')
            .eq('user_id', userId)
            .maybeSingle();

        if (cart) {
            await supabase.from('Cart_Items').delete().eq('cart_id', cart.cart_id);
        }

        await supabase.from('Action_Logs').insert([{
            editor_id: userId,
            action_detail: `ลูกค้าทำการจองกล้อง (รหัสรับของ: ${generatedPickupCode}) ยอด ${total_amount} บาท`
        }]);

        console.log('Checkout Success - Order ID:', order.order_id, '| Pickup Code:', generatedPickupCode);
        
        res.status(201).json({
            message: 'สั่งซื้อสำเร็จ!',
            order_id: order.order_id,
            pickup_code: generatedPickupCode
        });

    } catch (error) {
        console.error("Checkout Error:", error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.confirmPickup = async (req, res) => {
    const { order_id } = req.params;
    console.log('Confirm Pickup - Order ID:', order_id);

    try {
        const { data, error } = await supabase
            .from('Orders')
            .update({ order_status: 'picked_up' })
            .eq('order_id', order_id)
            .select();

        if (error) throw error;
        res.json({ message: 'เปลี่ยนสถานะเป็น: รับของแล้ว', data });
    } catch (error) {
        console.error('Confirm Pickup Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.confirmReturn = async (req, res) => {
    const { order_id } = req.params;
    console.log('Confirm Return - Order ID:', order_id);

    try {
        const { data, error } = await supabase
            .from('Orders')
            .update({ order_status: 'returned' })
            .eq('order_id', order_id)
            .select();

        if (error) throw error;
        res.json({ message: 'เปลี่ยนสถานะเป็น: คืนของแล้ว', data });
    } catch (error) {
        console.error('Confirm Return Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.getOrderHistory = async (req, res) => {
    const userId = req.user.userId;
    console.log('Get Order History - User ID:', userId);

    try {
        const { data, error } = await supabase
            .from('Orders')
            .select(`
                *,
                Order_Items (
                    *,
                    Cameras (brand, model, image_url, price_per_day)
                )
            `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json({ data });
    } catch (error) {
        console.error("Get Order History Error:", error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.getAllOrdersAdmin = async (req, res) => {
    console.log('Admin Action: Accessing all orders');

    try {
        const { data, error } = await supabase
            .from('Orders')
            .select(`
                *,
                Order_Items (
                    *,
                    Cameras (brand, model, image_url) 
                )
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json({ data });
    } catch (error) {
        console.error("Admin Get All Orders Error:", error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.updateOrderStatus = async (req, res) => {
    const adminId = req.user.userId; 
    const { id } = req.params;
    const { order_status } = req.body;

    console.log('Admin ID:', adminId, '| Update Order ID:', id, '| New Status:', order_status);

    try {
        const { data, error } = await supabase
            .from('Orders')
            .update({ order_status })
            .eq('order_id', id)
            .select();
            
        if (error) throw error;

        await supabase.from('Action_Logs').insert([{
            editor_id: adminId, 
            action_detail: `Admin เปลี่ยนสถานะออเดอร์ #${id} เป็น '${order_status}'`
        }]);

        res.json({ message: 'อัปเดตสถานะสำเร็จ', data });
    } catch (error) {
        console.error("Update Order Status Error:", error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.deleteOrderAdmin = async (req, res) => {
    const { id } = req.params;
    console.log('Admin Action: Delete Order ID:', id);

    try {
        const { error: itemsError } = await supabase.from('Order_Items').delete().eq('order_id', id);
        if (itemsError) throw itemsError;

        const { error: orderError } = await supabase.from('Orders').delete().eq('order_id', id);
        if (orderError) throw orderError;

        res.json({ message: 'ลบออเดอร์สำเร็จ' });
    } catch (error) {
        console.error("Delete Order Admin Error:", error.message);
        res.status(500).json({ error: error.message });
    }
};