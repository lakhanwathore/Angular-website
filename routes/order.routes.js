import express from "express";
import { createOrder, getUserOrders, getOrderById } from "../controllers/order.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

// Protected routes (only logged-in users)

// Place new order
router.post("/", authMiddleware, createOrder);

// Get all orders for logged-in user 
router.get("/", authMiddleware, getUserOrders);

// Get a single order by ID 
router.get("/:id", authMiddleware, getOrderById);


export default router;
