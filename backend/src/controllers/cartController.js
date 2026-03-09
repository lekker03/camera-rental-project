// cartController.js
const supabase = require('../config/supabase');

// 1. ฟังก์ชันผู้ช่วย: คำนวณสต็อกที่ว่างอยู่ในช่วงวันที่เลือก
async function checkAvailableStock(cameraId, startDate, endDate) {
    const { data: camera } = await supabase
        .from('Cameras')
        .select('total_stock')
        .eq('camera_id', cameraId)
        .single();
        
    if (!camera) {
        console.warn('Stock Check Error: Camera not found');
        return 0;
    }
    const totalStock = camera.total_stock;

    const { data: bookedItems, error } = await supabase
        .from('Order_Items')
        .select('quantity')
        .eq('camera_id', cameraId)
        .eq('item_status', 'not_returned') 
        .lte('start_date', endDate)
        .gte('end_date', startDate);

    if (error) {
        console.error('Stock Check DB Error:', error.message);
        return 0;
    }

    let bookedQuantity = 0;
    if (bookedItems && bookedItems.length > 0) {
        bookedQuantity = bookedItems.reduce((sum, item) => sum + item.quantity, 0);
    }

    return totalStock - bookedQuantity;
}

exports.addToCart = async (req, res) => {
    const userId = req.user.userId;
    const { camera_id, quantity, start_date, end_date } = req.body;
    console.log(`Add to Cart - User: ${userId} | Camera: ${camera_id} | Qty: ${quantity}`);

    try {
        const availableStock = await checkAvailableStock(camera_id, start_date, end_date);
        
        if (quantity > availableStock) {
            console.warn(`Add to Cart Failed: Only ${availableStock} in stock`);
            return res.status(400).json({ 
                error: `กล้องรุ่นนี้ในช่วงวันที่คุณเลือก มีคิวว่างเหลือเพียง ${availableStock} ตัว` 
            });
        }

        let { data: cart, error: findError } = await supabase
            .from('Carts').select('cart_id').eq('user_id', userId).maybeSingle();
        
        if (findError) throw findError;

        if (!cart) {
            const { data: newCart, error: createError } = await supabase
                .from('Carts').insert([{ user_id: userId }]).select().single();
            if (createError) throw createError;
            cart = newCart;
        }

        const { data, error } = await supabase
            .from('Cart_Items')
            .insert([{ cart_id: cart.cart_id, camera_id, quantity, start_date, end_date }])
            .select();

        if (error) throw error;

        console.log('Add to Cart Success');
        res.status(201).json({ message: 'เพิ่มลงตะกร้าสำเร็จ', data });
    } catch (error) {
        console.error('Add to Cart Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.getCart = async (req, res) => {
    const userId = req.user.userId;
    console.log(`Get Cart - User: ${userId}`);

    try {
        const { data: cart } = await supabase
            .from('Carts').select('cart_id').eq('user_id', userId).maybeSingle();

        if (!cart) return res.json({ data: [] });

        const { data, error } = await supabase
            .from('Cart_Items')
            .select('*, Cameras(brand, model, price_per_day, image_url)')
            .eq('cart_id', cart.cart_id);
        
        if (error) throw error;

        res.json({ data });
    } catch (error) {
        console.error('Get Cart Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.updateCartItem = async (req, res) => {
    const { id } = req.params;
    const { quantity } = req.body;
    console.log(`Update Cart Item - Item: ${id} | New Qty: ${quantity}`);

    try {
        const { data: cartItem } = await supabase
            .from('Cart_Items')
            .select('camera_id, start_date, end_date')
            .eq('cart_item_id', id)
            .single();

        if (!cartItem) {
            return res.status(404).json({ error: 'ไม่พบสินค้าในตะกร้า' });
        }

        const availableStock = await checkAvailableStock(cartItem.camera_id, cartItem.start_date, cartItem.end_date);

        if (quantity > availableStock) {
            console.warn(`Update Cart Failed: Only ${availableStock} in stock`);
            return res.status(400).json({ 
                error: `ไม่สามารถเพิ่มจำนวนได้ คิวว่างในช่วงเวลานี้เหลือเพียง ${availableStock} ตัว` 
            });
        }

        const { data, error } = await supabase
            .from('Cart_Items')
            .update({ quantity })
            .eq('cart_item_id', id)
            .select();

        if (error) throw error;

        console.log('Update Cart Success');
        res.json({ message: 'อัปเดตจำนวนสำเร็จ', data });
    } catch (error) {
        console.error('Update Cart Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.removeFromCart = async (req, res) => {
    const { id } = req.params;
    console.log(`Remove Cart Item - Item: ${id}`);

    try {
        const { error } = await supabase.from('Cart_Items').delete().eq('cart_item_id', id);
        if (error) throw error;

        console.log('Remove Cart Success');
        res.json({ message: 'ลบออกจากตะกร้าแล้ว' });
    } catch (error) {
        console.error('Remove Cart Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};