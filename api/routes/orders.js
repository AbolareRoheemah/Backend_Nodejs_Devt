const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');
const OrdersController = require('../controllers/orders')

// GET all orders
router.get('/', checkAuth, OrdersController.get_all_orders);

// POST create an order
router.post('/', checkAuth, OrdersController.create_order);

// GET an order by ID
router.get('/:orderId', checkAuth, OrdersController.get_order_by_id);

router.delete("/:orderId", checkAuth, OrdersController.delete_order);

module.exports = router;