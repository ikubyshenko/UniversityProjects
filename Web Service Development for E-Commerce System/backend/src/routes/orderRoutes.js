
import express from 'express';

import {
    getAllOrders,
    getOrderById,
    addOrder,
    updateOrderStatus,
    deleteOrder
} from '../controllers/orderController.js';

const router = express.Router();

router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.post('/', addOrder);
router.put('/:id', updateOrderStatus);
router.delete('/:id', deleteOrder);

export default router;
