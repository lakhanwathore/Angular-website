
import Order from "../models/order.model.js";




export const createOrder = async (req, res) => {

    // res.json({ message: "Order API working fine" });

    try {
        const { products, totalAmount, paymentMethod } = req.body;

        if (!products || products.length === 0) {
            return res.status(400).json({ error: "Products are required" });
        }

        const order = await Order.create({
            userId: req.user.id, // coming from authMiddleware
            products,
            totalAmount,
            paymentMethod,
            status: "Pending",
        });

        res.status(201).json({ message: "Order placed successfully", order });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }

};

export const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id });
        res.status(200).json({ orders });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const getOrderById = async (req, res) => {
    try {
        const orderId = req.params.id;

        // Find order by ID and populate product details
        const order = await Order.findById(orderId).populate("products.productId");

        // If no order found
        if (!order) {
            return res.status(404).json({ error: "Order not found" });
        }

        // Ensure user can only view their own order
        if (order.userId.toString() !== req.user.id) {
            return res.status(403).json({ error: "Access denied" });
        }

        res.status(200).json({ order });
    } catch (error) {
        console.error("Error fetching order by ID:", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

