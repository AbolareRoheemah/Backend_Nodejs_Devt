const express = require('express');
const router = express.Router();
const mongoose = require("mongoose");
const checkAuth = require('../middleware/check-auth');

const Order = require("../models/order")
const Product = require("../models/product")

// GET all orders
router.get('/', checkAuth, (req, res, next) => {
    Order.find()
    .select("_id product quantity")
    .populate("product", "name price")
    .exec()
    .then(docs => {
        res.status(200).json({
            message: 'Orders were fetched',
            count: docs.length,
            orders: docs.map(doc => ({
                _id: doc._id,
                product: doc.product,
                quantity: doc.quantity,
                request: {
                    type: "GET",
                    url: `http://localhost:3000/orders/${doc._id}`
                }
            }))
        });
    })
    .catch(err => {
        res.status(500).json({ error: err.message });
    });
});

// POST create an order
router.post('/', checkAuth, (req, res, next) => {
    Product.findById(req.body.productId)
    .then(product => {
        if (!product) {
            return res.status(404).json({
                message: 'Product with id `' + req.body.productId + '` not found'
            });
        }
        const order = new Order({
            _id: new mongoose.Types.ObjectId(),
            product: req.body.productId,
            quantity: req.body.quantity
        });
        return order.save();
    })
    .then(order => {
        // If no order (e.g., Product not found), prevent response loop
        if (!order) return;
        res.status(201).json({
            message: "Order stored",
            createdOrder: {
                _id: order._id,
                product: order.product,
                quantity: order.quantity
            },
            request: {
                type: "GET",
                url: `http://localhost:3000/orders/${order._id}`
            }
        });
    })
    .catch(err => {
        res.status(500).json({ error: err.message });
    });
});

// GET an order by ID
router.get('/:orderId', checkAuth, (req, res, next) => {
    const id = req.params.orderId;
    Order.findById(id)
    .select("_id product quantity")
    .populate("product", "name price")
    .exec()
    .then(order => {
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        res.status(200).json({
            order: {
                _id: order._id,
                product: order.product,
                quantity: order.quantity
            },
            request: {
                type: "GET",
                url: `http://localhost:3000/orders`
            }
        });
    })
    .catch(err => {
        res.status(500).json({ error: err.message });
    });
});

router.delete("/:orderId", checkAuth, (req, res, next) => {
    // Expect an orderId in the body to delete a specific order
    const orderId = req.params.orderId;

    Order.deleteOne({ _id: orderId })
        .exec()
        .then(result => {
            if (result.deletedCount === 0) {
                return res.status(404).json({ message: 'Order not found' });
            }
            res.status(200).json({
                message: 'Order deleted',
                request: {
                    type: 'POST',
                    url: 'http://localhost:3000/orders',
                    body: { productId: 'ID', quantity: 'Number' }
                }
            });
        })
        .catch(err => {
            res.status(500).json({ error: err.message });
        });
});

module.exports = router;