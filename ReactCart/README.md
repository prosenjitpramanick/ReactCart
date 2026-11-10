# ReactCart - Full-Stack E-Commerce Application

A modern, responsive, full-featured shopping cart application built with **FastAPI**, **SQLite**, and **ReactJS (Vite & Tailwind CSS)** featuring **Stripe Payment Integration**, **JWT Authentication**, and an **Admin Management Suite**.

---

## 🔑 Quick Login Credentials

The database is pre-seeded with ready-to-use Administrator and Customer accounts.

| Role | Email | Password | Access Level | Description |
| :--- | :--- | :--- | :--- | :--- |
| **System Administrator** | `admin@reactcart.com` | `admin123` | Full Access (`/admin`) | Admin console, product CRUD, category CRUD, order status management, user management |
| **Primary Customer** | `customer@reactcart.com` | `customer123` | Customer Storefront | Jane Doe, pre-loaded with past orders, reviews, and wishlist |
| **Customer 2** | `marcus@example.com` | `password123` | Customer Storefront | Marcus Chen, Seattle WA |
| **Customer 3** | `sarah@example.com` | `password123` | Customer Storefront | Sarah Jenkins, New York NY |

> [!TIP]
> **One-Click Login Buttons**: On the [Sign In page](http://localhost:5173/login), you can click **"Demo Admin"** or **"Demo Customer"** to automatically populate credentials and sign in instantly without typing!

---

## 💳 Stripe Test Payment Details

On the [Checkout Page](http://localhost:5173/checkout), you can use test card credentials or click the **"Autofill Test Card"** button:

- **Card Number**: `4242 4242 4242 4242`
- **Expiry Date**: `12/28` (or any future date)
- **CVC**: `123`
- **ZIP / Postal**: `97477` (or any valid code)

---

## 🚀 Quick Start Guide

> 📖 **Need a detailed walkthrough?** See the step-by-step [INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md) for full setup instructions, prerequisites, and FAQs.

### 1. Launch Both Backend & Frontend Together
In the root directory, simply run:
```bash
./start.sh
```
This concurrently starts:
- **Frontend UI**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:8000](http://localhost:8000)
- **Interactive Swagger API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### 2. Running Services Individually

#### Run Backend Server:
```bash
./run_backend.sh
# Or manually:
cd backend
./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### Run Frontend Server:
```bash
./run_frontend.sh
# Or manually:
cd frontend
npm run dev
```

#### Re-seed Database (optional):
If you ever want to reset all products, orders, categories, and reviews to fresh sample data:
```bash
cd backend
./venv/bin/python3 seed.py
```

---

## 🌟 Feature Overview

### A) Front End (Customer Facing)
1. **Home Page (`/`)**:
   - Hero banner with headline, member benefits, and call to action.
   - Interactive category showcase cards with item count badges.
   - Featured products grid with live ratings, discounts, and quick "Add to Cart" / wishlist actions.
   - Free shipping progress incentives.
2. **Category List Page (`/categories`)**:
   - Directory listing of all 8 store departments with cover photography, product counters, and descriptions.
3. **Category Details Page (`/categories/:slug`)**:
   - Displays all products within the selected category.
   - Live filters by maximum price and sorting (Newest, Price: Low-to-High, High-to-Low, Highest Rated, Most Popular).
4. **Product Details Page (`/products/:slug`)**:
   - High-resolution product image and stock availability indicator.
   - Dynamic quantity selector and "Add to Cart" button with stock limits.
   - Instant wishlist toggle.
   - Customer Reviews section: average rating breakdown, verified reviews list, and star rating submission form (1–5 stars + comment).
5. **Cart, Checkout & Stripe Payment (`/cart`, `/checkout`)**:
   - **Cart**: Real-time quantity adjustment, item removal, free shipping progress bar, promo code engine (try `REACTCART10` for 10% off), subtotal, tax (8%), and grand total.
   - **Checkout**: Shipping address form (pre-filled from user profile) and Stripe credit card payment authorization.
   - **Order Confirmation (`/order-success/:orderId`)**: Receipt summary with reference ID, visual progress tracker, printable invoice view, items purchased, and shipment destination.
6. **Authentication (`/login`, `/signup`)**:
   - User registration and JWT-secured login.
   - One-click demo test account buttons for both Admin and Customer accounts.
7. **User Dashboard (`/dashboard`)**:
   - **Profile Management**: Update name, phone, address, avatar, and password.
   - **My Orders**: Complete order history with fulfillment statuses and receipts.
   - **My Wishlist**: Grid of saved items with quick move-to-cart or remove.
   - **My Reviews**: List of product reviews written with delete management.

### B) Admin Suite (`/admin`)
1. **Admin Dashboard**:
   - Key metrics: Total Revenue (Stripe verified), Total Orders, Catalog Items, and Registered Users.
   - Category revenue performance breakdown.
   - Recent orders table with live fulfillment statuses.
2. **Catalog Management (`/admin/products`)**:
   - Add new product modal, edit product, delete product, manage stock levels, and toggle homepage featured status.
3. **Category Management (`/admin/categories`)**:
   - Create, edit, and delete store categories and department images.
4. **Order Fulfillment (`/admin/orders`)**:
   - View all customer orders.
   - Filter by status (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`).
   - Real-time dropdown to update order fulfillment and payment status.
   - **Export to CSV**: Download all orders into an Excel/CSV spreadsheet report.
5. **User Management (`/admin/users`)**:
   - View all registered customers.
   - Promote customers to Administrators or revoke admin privileges.
   - Delete user accounts.

---

## 🛠️ Tech Stack & Architecture

- **Backend**: Python 3.10+, FastAPI, SQLAlchemy 2.0 ORM, SQLite (`reactcart.db`), PyJWT, Passlib (Bcrypt), Stripe Python SDK.
- **Frontend**: React 18, Vite, React Router 6, Tailwind CSS, Lucide Icons, Axios.
- **Database**: SQLite (ACID compliant, zero configuration required).

---

## 🧪 Automated Testing
A complete 13-point test suite is included in `backend/test_api.py`. To run all tests:
```bash
cd backend
./venv/bin/python3 test_api.py
```
Outputs:
- ✓ Root & Health endpoints
- ✓ Category & product retrieval (8 categories, 25 products)
- ✓ Customer & Admin JWT authentication
- ✓ Wishlist toggling
- ✓ Review creation & rating auto-recalculation
- ✓ Stripe payment intent generation
- ✓ Order creation with stock deduction
- ✓ Order payment confirmation
- ✓ Admin statistics & live order status updates
