

const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    orderId: {
        type: Number,
        required: true,
        unique: true
    },
    items: [
        {
            name: {
                type: String,
                required: true,
                trim: true
            },
            price: {
                type: Number,
                required: true,
                min: 0
            },
            quantity: {
                type: Number,
                required: true,
                min: 1,
                max: 20
            }
        }
    ],
    total: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: [
            "Pending",
            "Preparing",
            "Out for Delivery",
            "Delivered",
            "Cancelled"
        ],
        default: "Pending"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Order", orderSchema);




// const mongoose = require("mongoose");

// const orderSchema = new mongoose.Schema({
//     orderId: {
//         type: Number,
//         required: true,
//         unique: true
//     },
//     items: [
//         {
//             name: {
//                 type: String,
//                 required: true
//             },
//             price: {
//                 type: Number,
//                 required: true
//             },
//             quantity: {
//                 type: Number,
//                 required: true
//             }
//         }
//     ],
//     total: {
//         type: Number,
//         required: true
//     },
//     status: {
//         type: String,
//         default: "Pending"
//     },
//     createdAt: {
//         type: Date,
//         default: Date.now
//     }
// });

// module.exports = mongoose.model("Order", orderSchema);