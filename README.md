# ShopEase – Full Stack E-Commerce Web Application

ShopEase is a full-stack e-commerce web application designed to provide a smooth and user-friendly online shopping experience. It allows customers to explore products, manage their shopping cart and wishlist, place orders, and track their purchases.

The application includes a dedicated Admin Dashboard for managing products and monitoring customer orders.

## Features

### User Features
- User registration and login.
- Secure authentication using JWT.
- Password hashing using bcrypt.
- Browse and explore products.
- Search and filter products.
- Shopping cart management.
- Add and remove wishlist items.
- Product details and selection.
- Secure checkout and order placement.
- View personal order history through My Orders.
- Track order status.

### Admin Features
- Dedicated Admin Dashboard.
- Add new products.
- Update existing products.
- Delete products.
- Manage product inventory and stock.
- View customer orders.
- Update order statuses.
- View registered users.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB Atlas
- Mongoose

### Authentication & Security
- JSON Web Token (JWT)
- bcryptjs

## Project Structure

```text
ShopEase-MongoDB/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── seedProducts.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── AdminDashboard.jsx
│   │   ├── App.jsx
│   │   ├── MyOrders.jsx
│   │   ├── Checkout.jsx
│   │   └── products.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/kaviyarasiselvaraj/ShopEase-MongoDB.git
cd ShopEase-MongoDB
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
```

Replace the placeholder values with your own MongoDB Atlas connection string and a secure JWT secret.

Start the backend server:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Database

ShopEase uses MongoDB Atlas as its cloud database and Mongoose for database operations.

The application stores:
- User accounts and authentication details.
- Product information and inventory.
- Customer orders and order items.
- Order and payment information.

## Security

- Passwords are hashed before being stored.
- JWT is used for user authentication.
- Protected routes restrict unauthorized access.
- Admin-only routes restrict administrative operations.
- Environment variables are used for sensitive configuration.

**Note:** Never upload `.env` files or expose database credentials in a public repository.

## Author

**Kaviyarasi Selvaraj**

GitHub: https://github.com/kaviyarasiselvaraj

---

*ShopEase – Making Online Shopping Simple and Convenient.*