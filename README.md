# Feastly – Premium Food Delivery

Feastly is a responsive food-ordering demo built with HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, and Mongoose.

## Features

- Responsive homepage and food menu
- Menu category filters (pizza, burgers, pasta, desserts, drinks, and more)
- Static menu preview remains visible when the API is not deployed
- Menu can be loaded dynamically from MongoDB through the Express API
- Add-to-cart interactions and cart persistence with LocalStorage
- Server-side order validation using trusted MongoDB prices
- Orders stored in MongoDB
- Location permission interaction

## Requirements

- Node.js (18 or newer recommended)
- MongoDB running locally, or a MongoDB Atlas connection string

## Run locally

1. Open the project folder in VS Code or a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Make sure MongoDB is running. The default local connection is:

   ```text
   mongodb://127.0.0.1:27017/feastly
   ```

4. Seed the menu into MongoDB:

   ```bash
   node seedfood.js
   ```

   **Note:** the seed script replaces the existing `foods` collection with the 16 menu items included in `seedfood.js`. Back up any custom food records before running it.

5. Start the server:

   ```bash
   npm start
   ```

6. Open `http://localhost:3000`.

## API endpoints

- `GET /api/foods` – retrieve menu items
- `POST /api/foods` – add a menu item
- `POST /api/orders` – place an order; item prices are read from MongoDB on the server
- `GET /api/orders` – retrieve orders
- `GET /api/orders/:id` – retrieve one order
- `PATCH /api/orders/:id` – update an order status

## Deployment note

GitHub Pages can host the static frontend and show the built-in menu preview, but it cannot run the Node.js/Express API or connect directly to MongoDB. For live database menu loading and real order placement, deploy the backend separately and configure the frontend to use that backend URL.

## Technologies

HTML5 · CSS3 · JavaScript · Node.js · Express.js · MongoDB · Mongoose

## Author

Mohammad Aamir
