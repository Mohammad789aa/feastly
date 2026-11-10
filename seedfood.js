const mongoose = require("mongoose");
const Food = require("./models/food");

const foods = [
    {
        name: "Fresh Salad",
        price: 129,
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500"
    },
    {
        name: "Italian Pasta",
        price: 199,
        image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=500"
    },
    {
        name: "Classic Burger",
        price: 159,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500"
    },
    {
        name: "Healthy Salad",
        price: 139,
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500"
    }
];

async function seedFoods() {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/feastly");

        await Food.deleteMany({});
        await Food.insertMany(foods);

        console.log("Foods saved to MongoDB!");
    } catch (error) {
        console.log(error);
    } finally {
        await mongoose.connection.close();
    }
}

seedFoods();