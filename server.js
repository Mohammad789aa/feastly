
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Food = require("./models/food");
const Order = require("./models/order");

const app = express();

const PORT = process.env.PORT || 3000;
const MONGO_URI =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/feastly";

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(__dirname));

// Allowed order statuses
const allowedStatuses = [
    "Pending",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
];

// Test API
app.get("/api", (req, res) => {
    res.json({
        message: "Welcome to Feastly Backend!",
        status: "Server is working"
    });
});

// Get all food items
app.get("/api/foods", async (req, res) => {
    try {
        const foods = await Food.find();
        res.status(200).json(foods);
    } catch (error) {
        console.error("Fetch foods error:", error);

        res.status(500).json({
            message: "Failed to fetch foods."
        });
    }
});

// Add a new food item
app.post("/api/foods", async (req, res) => {
    try {
        const { name, price, image, category, description } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof price !== "number" ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            return res.status(400).json({
                message: "Valid food name and price are required."
            });
        }

        const newFood = await Food.create({
            name: name.trim(),
            price,
            image,
            category,
            description
        });

        res.status(201).json({
            message: "Food added successfully!",
            food: newFood
        });
    } catch (error) {
        console.error("Add food error:", error);

        res.status(500).json({
            message: "Failed to add food."
        });
    }
});

// Place an order
app.post("/api/orders", async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty or invalid."
            });
        }

        for (const item of items) {
            if (
                !item ||
                typeof item.name !== "string" ||
                !item.name.trim() ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 20
            ) {
                return res.status(400).json({
                    message: "Invalid food item or quantity."
                });
            }
        }

        // Look up trusted names and prices from MongoDB; never trust client prices.
        const foodNames = [...new Set(items.map(item => item.name.trim()))];
        const foods = await Food.find({ name: { $in: foodNames } }).lean();
        const foodByName = new Map(foods.map(food => [food.name, food]));

        const orderItems = [];

        for (const item of items) {
            const food = foodByName.get(item.name.trim());

            if (!food) {
                return res.status(400).json({
                    message: `"${item.name}" is not available on the current menu.`
                });
            }

            orderItems.push({
                name: food.name,
                price: food.price,
                quantity: item.quantity
            });
        }

        // Calculate total on the server
        const total = orderItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const order = await Order.create({
            orderId: Date.now(),
            items: orderItems,
            total,
            status: "Pending"
        });

        res.status(201).json({
            message: "Order placed successfully!",
            order
        });

    } catch (error) {
        console.error("Order save error:", error);

        res.status(500).json({
            message: "Failed to place order."
        });
    }
});

// Get all orders
app.get("/api/orders", async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });

        res.status(200).json(orders);
    } catch (error) {
        console.error("Fetch orders error:", error);

        res.status(500).json({
            message: "Failed to fetch orders."
        });
    }
});

// Get a single order
app.get("/api/orders/:id", async (req, res) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: "Invalid order ID."
            });
        }

        const order = await Order.findOne({ orderId });

        if (!order) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.status(200).json(order);
    } catch (error) {
        console.error("Fetch order error:", error);

        res.status(500).json({
            message: "Failed to fetch order."
        });
    }
});

// Update order status
app.patch("/api/orders/:id", async (req, res) => {
    try {
        const orderId = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: "Invalid order ID."
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status."
            });
        }

        const order = await Order.findOneAndUpdate(
            { orderId },
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.status(200).json({
            message: "Order status updated successfully!",
            order
        });

    } catch (error) {
        console.error("Update order error:", error);

        res.status(500).json({
            message: "Failed to update order."
        });
    }
});

// Start server only after MongoDB connects
async function startServer() {
    try {
        await mongoose.connect(MONGO_URI);

        console.log("MongoDB connected!");

        app.listen(PORT, () => {
            console.log(
                `Feastly server is running on http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

startServer();

// const express = require("express");
// const mongoose = require("mongoose");

// mongoose.connect("mongodb://127.0.0.1:27017/feastly")
//     .then(() => {
//         console.log("MongoDB connected!");
//     })
//     .catch((error) => {
//         console.log("MongoDB connection error:", error);
//     });
// const path = require("path");
// const cors = require("cors");
// const app = express();
// app.use(cors());

// const PORT = 3000;
// const Food = require("./models/food");
// const Order = require("./models/order");
// // Temporary order storage (no MongoDB)
// let orders = [];
// // Serve Feastly frontend files
// app.use(express.static(__dirname));

// // Test API
// app.get("/api", (req, res) => {
//     res.json({
//         message: "Welcome to Feastly Backend!",
//         status: "Server is working"
//     });
// });

// // Food items API


// app.get("/api/foods", async (req, res) => {
//     try {
//         const foods = await Food.find();
//         res.json(foods);
//     } catch (error) {
//         res.status(500).json({ message: "Failed to fetch foods" });
//     }
// });

// app.use(express.json());

// app.post("/api/foods", (req, res) => {
//     const newFood = req.body;

//     res.status(201).json({
//         message: "Food received successfully",
//         food: newFood
//     });
// });

// app.post("/api/orders", async (req, res) => {
//     try {
//         const { items } = req.body;

//         if (!Array.isArray(items) || items.length === 0) {
//             return res.status(400).json({
//                 message: "Your cart is empty or invalid."
//             });
//         }

//         const menu = {
//             "Fresh Salad": 129,
//             "Italian Pasta": 199,
//             "Classic Burger": 159,
//             "Healthy Salad": 139
//         };

//         const orderItems = [];

//         for (const item of items) {
//             if (
//                 typeof item.name !== "string" ||
//                 !Number.isInteger(item.quantity) ||
//                 item.quantity < 1 ||
//                 item.quantity > 20 ||
//                 !Object.hasOwn(menu, item.name)
//             ) {
//                 return res.status(400).json({
//                     message: "Invalid food item or quantity."
//                 });
//             }

//             orderItems.push({
//                 name: item.name,
//                 price: menu[item.name],
//                 quantity: item.quantity
//             });
//         }

//         const total = orderItems.reduce(
//             (sum, item) => sum + item.price * item.quantity,
//             0
//         );

//         const order = await Order.create({
//             orderId: Date.now(),
//             items: orderItems,
//             total,
//             status: "Pending"
//         });

//         res.status(201).json({
//             message: "Order placed successfully!",
//             order
//         });

//     } catch (error) {
//         console.error("Order save error:", error);
//         res.status(500).json({
//             message: "Failed to place order."
//         });
//     }
// });

// app.get("/api/orders", async (req, res) => {
//     try {
//         const orders = await Order.find().sort({ createdAt: -1 });
//         res.json(orders);
//     } catch (error) {
//         console.error("Fetch orders error:", error);
//         res.status(500).json({ message: "Failed to fetch orders" });
//     }
// });

// app.get("/api/orders/:id", async (req, res) => {
//     try {
//         const order = await Order.findOne({
//             orderId: Number(req.params.id)
//         });

//         if (!order) {
//             return res.status(404).json({
//                 message: "Order not found"
//             });
//         }

//         res.json(order);
//     } catch (error) {
//         console.error("Fetch order error:", error);
//         res.status(500).json({ message: "Failed to fetch order" });
//     }
// });

// app.patch("/api/orders/:id", async (req, res) => {
//     try {
//         const { status } = req.body;

//         const allowedStatuses = [
//             "Pending",
//             "Preparing",
//             "Out for Delivery",
//             "Delivered",
//             "Cancelled"
//         ];

//         if (!allowedStatuses.includes(status)) {
//             return res.status(400).json({
//                 message: "Invalid order status"
//             });
//         }

//         const order = await Order.findOneAndUpdate(
//             { orderId: Number(req.params.id) },
//             { status },
//             { new: true }
//         );

//         if (!order) {
//             return res.status(404).json({
//                 message: "Order not found"
//             });
//         }

//         res.json({
//             message: "Order status updated successfully!",
//             order


//         });
//     } catch (error) {
//         console.error("Update order error:", error);
//         res.status(500).json({
//             message: "Failed to update order"
//         });
//     }
// });
// // Start server
// app.listen(PORT, () => {
//     console.log(`Feastly server is running on http://localhost:${PORT}`);
// });
