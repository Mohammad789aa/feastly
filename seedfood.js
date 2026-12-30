const mongoose = require("mongoose");
const Food = require("./models/food");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/feastly";

const foods = [
    { name: "Salami Pizza", price: 199, category: "pizza", image: "https://pub-aaa82e9851064d22b954c3ebbafc9ae6.r2.dev/legacy/webp/slice-of-pizza-salami-x3-zav_wuUj5p3iaCDAqi.webp", description: "Freshly prepared salami pizza from the Feastly kitchen." },
    { name: "Pepperoni Pizza", price: 249, category: "pizza", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80", description: "Freshly prepared pepperoni pizza from the Feastly kitchen." },
    { name: "Chocolate Ice Cream", price: 99, category: "dessert", image: "https://pub-aaa82e9851064d22b954c3ebbafc9ae6.r2.dev/legacy/webp/bowl-of-ice-cream-with-chocolate-labZgS7rWlAKNphP8l9jI.webp", description: "Freshly prepared chocolate ice cream from the Feastly kitchen." },
    { name: "Chilli Potato", price: 129, category: "sides", image: "https://image.shutterstock.com/image-photo/marble-plank-with-delicious-cooked-sweet-potatoes-lemon-thyme-garlic-and-sauce-o-600nw-1946426764.jpg", description: "Freshly prepared chilli potato from the Feastly kitchen." },
    { name: "Hot Coffee", price: 79, category: "drinks", image: "https://pub-aaa82e9851064d22b954c3ebbafc9ae6.r2.dev/legacy/webp/rich-coffee-in-a-white-cup-surrounded-by-beans-RYyIVYZ4NZn9lDCx0B35g.webp", description: "Freshly prepared hot coffee from the Feastly kitchen." },
    { name: "Classic Pizza", price: 229, category: "pizza", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80", description: "Freshly prepared classic pizza from the Feastly kitchen." },
    { name: "Veggie Supreme Pizza", price: 239, category: "pizza", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80", description: "Freshly prepared veggie supreme pizza from the Feastly kitchen." },
    { name: "Noodles", price: 149, category: "mains", image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&q=80", description: "Freshly prepared noodles from the Feastly kitchen." },
    { name: "Grilled Special", price: 279, category: "mains", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", description: "Freshly prepared grilled special from the Feastly kitchen." },
    { name: "Strawberry Cake", price: 119, category: "dessert", image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80", description: "Freshly prepared strawberry cake from the Feastly kitchen." },
    { name: "Donuts", price: 89, category: "dessert", image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&q=80", description: "Freshly prepared donuts from the Feastly kitchen." },
    { name: "Cheeseburger", price: 179, category: "burger", image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80", description: "Freshly prepared cheeseburger from the Feastly kitchen." },
    { name: "Fresh Salad", price: 129, category: "salad", image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80", description: "Freshly prepared fresh salad from the Feastly kitchen." },
    { name: "Italian Pasta", price: 199, category: "pasta", image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600&q=80", description: "Freshly prepared italian pasta from the Feastly kitchen." },
    { name: "Classic Burger", price: 159, category: "burger", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80", description: "Freshly prepared classic burger from the Feastly kitchen." },
    { name: "Healthy Salad", price: 139, category: "salad", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80", description: "Freshly prepared healthy salad from the Feastly kitchen." },
];

async function seedFoods() {
    try {
        await mongoose.connect(MONGO_URI);

        // This script intentionally replaces the food menu with this seed list.
        await Food.deleteMany({});
        await Food.insertMany(foods);

        console.log(`Saved ${foods.length} Feastly menu items to MongoDB!`);
    } catch (error) {
        console.error("Food seeding failed:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
    }
}

seedFoods();
