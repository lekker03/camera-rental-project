// cameraController.js
const supabase = require('../config/supabase');

exports.getAllCameras = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('Cameras')
            .select(`
                *,
                Categories!category_id (category_name) 
            `); 
        
        if (error) throw error;

        console.log(`Get All Cameras - Fetched ${data ? data.length : 0} items`);
        res.json({ data });
    } catch (error) {
        console.error('Get All Cameras Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.getCameraDetails = async (req, res) => {
    const { id } = req.params;
    const { start_date, end_date } = req.query;
    
    console.log(`Get Camera ID: ${id} | Dates: ${start_date || '-'} to ${end_date || '-'}`);

    try {
        const { data: camera, error } = await supabase.from('Cameras').select('*').eq('camera_id', id).single();
        if (error) throw error;

        let available_stock = camera.total_stock;

        if (start_date && end_date) {
            const { data: bookedItems, error: bookError } = await supabase
                .from('Order_Items')
                .select('quantity')
                .eq('camera_id', id)
                .or(`and(start_date.lte.${end_date},end_date.gte.${start_date})`)
                .neq('item_status', 'returned');
            
            if (bookError) console.error('Availability Check Error:', bookError.message);

            const bookedCount = bookedItems ? bookedItems.reduce((sum, item) => sum + item.quantity, 0) : 0;
            available_stock -= bookedCount;
            
            console.log(`Stock Check - Total: ${camera.total_stock} | Booked: ${bookedCount} | Available: ${available_stock}`);
        }

        res.json({ data: { ...camera, available_stock } });
    } catch (error) {
        console.error('Get Camera Details Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.createCamera = async (req, res) => {
    console.log('Admin Action: Create Camera | Payload:', req.body.model);
    
    try {
        const { data, error } = await supabase.from('Cameras').insert([req.body]).select();
        
        if (error) {
            console.error('Create Camera DB Error:', error.message);
            return res.status(400).json({ error: error.message });
        }
        
        console.log(`Camera created successfully with ID: ${data[0].camera_id}`);
        res.status(201).json({ message: 'เพิ่มกล้องสำเร็จ', data });
    } catch (error) {
        console.error('Create Camera Catch Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.updateCamera = async (req, res) => {
    const { id } = req.params;
    const { Categories, camera_id, ...updateData } = req.body;
    
    console.log(`Admin Action: Update Camera ID: ${id}`);

    try {
        const { data, error } = await supabase
            .from('Cameras')
            .update(updateData)
            .eq('camera_id', id)
            .select();
            
        if (error) throw error;
        
        console.log(`Camera ID: ${id} updated successfully`);
        res.json({ message: 'อัปเดตกล้องสำเร็จ', data });
    } catch (error) {
        console.error('Update Camera Catch Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.deleteCamera = async (req, res) => {
    const { id } = req.params;
    console.log(`Admin Action: Delete Camera ID: ${id}`);

    try {
        const { error } = await supabase
            .from('Cameras')
            .delete()
            .eq('camera_id', id);
            
        if (error) throw error;
        
        console.log(`Camera ID: ${id} deleted successfully`);
        res.json({ message: 'ลบกล้องสำเร็จ' });
    } catch (error) {
        console.error('Delete Camera Error:', error.message);
        res.status(500).json({ error: error.message });
    }
};