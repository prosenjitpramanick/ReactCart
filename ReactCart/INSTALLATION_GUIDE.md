# ReactCart - Step-by-Step Installation & Setup Guide

A comprehensive, beginner-friendly guide to setting up, running, testing, and troubleshooting the **ReactCart** e-commerce application (FastAPI + SQLite + ReactJS).

---

## 📋 System Prerequisites

Ensure you have the following installed on your operating system (Linux, macOS, or Windows WSL):

| Tool | Minimum Version | Check Command |
| :--- | :--- | :--- |
| **Python** | 3.10+ | `python3 --version` |
| **Node.js** | 18.0+ | `node -v` |
| **npm** | 9.0+ | `npm -v` |
| **SQLite3** | 3.30+ | `sqlite3 --version` |

---

## 📁 Project Directory Structure

```text
/var/www/html/Tutorals/ReactJs/ReactCart
├── backend/
│   ├── app/
│   │   ├── core/           # Database setup, JWT security & config
│   │   ├── models/         # SQLAlchemy models (User, Category, Product, Order, Review, Wishlist, Cart)
│   │   ├── schemas/        # Pydantic validation schemas
│   │   ├── routers/        # API routes (auth, categories, products, orders, cart, reviews, payments, admin)
│   │   └── main.py         # FastAPI application entry point
│   ├── reactcart.db        # SQLite database
│   ├── seed.py             # Database seed script
│   ├── test_api.py         # Automated API test suite
│   ├── requirements.txt    # Python backend dependencies
│   └── venv/               # Python virtual environment
├── frontend/
│   ├── src/                # React source code (Components, Pages, Context, Services)
│   ├── dist/               # Production build output
│   ├── package.json        # Node.js dependencies
│   ├── vite.config.js      # Vite configuration & API proxy
│   └── tailwind.config.js  # Tailwind CSS styling configuration
├── start.sh                # Automated launcher (runs backend & frontend concurrently)
├── run_backend.sh          # Starts FastAPI uvicorn server
├── run_frontend.sh         # Starts Vite React dev server
├── INSTALLATION_GUIDE.md   # This installation manual
└── README.md               # Project documentation & features
```

---

## 🛠️ Step 1: Clone or Navigate to the Project

Open your terminal and change into the project root directory:
```bash
cd /var/www/html/Tutorals/ReactJs/ReactCart
```

---

## 🐍 Step 2: Backend Setup (FastAPI & SQLite)

### 2.1 Navigate to the Backend Directory
```bash
cd /var/www/html/Tutorals/ReactJs/ReactCart/backend
```

### 2.2 Create a Python Virtual Environment
Creating an isolated environment keeps all packages organized inside the project:
```bash
python3 -m venv venv
```

### 2.3 Activate the Virtual Environment
- **On Linux/macOS**:
  ```bash
  source venv/bin/activate
  ```
- **On Windows (PowerShell)**:
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```

### 2.4 Install Python Dependencies
Install all required libraries (`fastapi`, `uvicorn`, `sqlalchemy`, `pydantic`, `stripe`, `passlib`, `bcrypt`, `PyJWT`, `email-validator`, `httpx`):
```bash
pip install -r requirements.txt
```

### 2.5 Seed the SQLite Database with Initial Data
Initialize and populate the database with **8 categories**, **25 realistic products**, **customer reviews**, and **pre-configured test accounts**:
```bash
python3 seed.py
```
*Expected Output:*
```text
Recreating database schema at absolute path...
Seeding Users...
Seeding Categories...
Seeding Products...
Seeding Reviews...
Seeding Sample Orders...
Database seeded successfully with 8 categories and 25 products!
Demo Admin credentials: email=admin@reactcart.com | password=admin123
Demo Customer credentials: email=customer@reactcart.com | password=customer123
```

### 2.6 Run Backend Automated Verification Tests (Optional but Recommended)
Run the 14 automated test suites to verify that all endpoints, auth, cart persistence, orders, and Stripe intent flows are working:
```bash
python3 test_api.py
```
*Expected Output:*
```text
🎉 ALL 14 TEST SUITES PASSED FLAWLESSLY!
```

---

## ⚛️ Step 3: Frontend Setup (React + Vite + Tailwind CSS)

### 3.1 Navigate to the Frontend Directory
```bash
cd /var/www/html/Tutorals/ReactJs/ReactCart/frontend
```

### 3.2 Install NPM Packages
Install React, React Router, Tailwind CSS, Lucide Icons, and Axios:
```bash
npm install
```

### 3.3 Build Production Assets (Optional)
To verify that all components compile with zero errors:
```bash
npm run build
```

---

## 🚀 Step 4: Starting the Application

You can start the entire application using either of the two methods below:

### Option A: One-Command Combined Startup (Recommended)
From the project root:
```bash
cd /var/www/html/Tutorals/ReactJs/ReactCart
./start.sh
```
*This script starts both the FastAPI server on port `8000` and the Vite dev server on port `5173` concurrently. Press `Ctrl + C` at any time to gracefully stop both.*

---

### Option B: Running in Two Separate Terminals

#### Terminal 1 (Backend):
```bash
cd /var/www/html/Tutorals/ReactJs/ReactCart
./run_backend.sh
```
*(Or manually: `cd backend && ./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`)*

#### Terminal 2 (Frontend):
```bash
cd /var/www/html/Tutorals/ReactJs/ReactCart
./run_frontend.sh
```
*(Or manually: `cd frontend && npm run dev`)*

---

## 🌐 Step 5: Accessing the Store & API Documentation

Once started, open your web browser:

| Interface | URL | Description |
| :--- | :--- | :--- |
| **React Storefront** | [http://localhost:5173](http://localhost:5173) | Customer shopping portal, categories, checkout, user dashboard |
| **FastAPI Backend API** | [http://localhost:8000](http://localhost:8000) | Root API endpoint |
| **Interactive API Docs** | [http://localhost:8000/docs](http://localhost:8000/docs) | Swagger UI to test every API endpoint interactively in browser |
| **ReDoc Documentation** | [http://localhost:8000/redoc](http://localhost:8000/redoc) | Alternative OpenAPI specifications view |

---

## 🔑 Step 6: Test Login Credentials

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@reactcart.com` | `admin123` | Full access (`/admin`), product CRUD, category CRUD, order management, user promotion |
| **Primary Customer** | `customer@reactcart.com` | `customer123` | Storefront, Wishlist, Saved Orders, Profile management |
| **Customer 2** | `marcus@example.com` | `password123` | Pre-loaded customer account |
| **Customer 3** | `sarah@example.com` | `password123` | Pre-loaded customer account |

> **Tip**: On the [Login Page](http://localhost:5173/login), click **"Demo Admin"** or **"Demo Customer"** to automatically populate credentials and sign in instantly without typing.

---

## 💳 Step 7: Stripe Payment Testing

When completing an order on the [Checkout Page](http://localhost:5173/checkout):
- **Card Number**: `4242 4242 4242 4242`
- **Expiration Date**: `12/28` (or any future month/year)
- **CVC**: `123`
- **Postal Code**: `97477` (or any 5-digit code)
- Or simply click the **"Autofill Test Card"** button.

### Optional: Connecting Your Own Live/Test Stripe Keys
By default, the backend operates in seamless test simulation mode. If you wish to use your real Stripe developer keys, create a `.env` file in `/backend/.env`:
```env
STRIPE_SECRET_KEY=sk_test_your_real_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_real_stripe_publishable_key
```

---

## 🔧 Troubleshooting & Frequently Asked Questions (FAQ)

### Q1: `Permission denied` when running `./start.sh`
Run chmod in the project root:
```bash
chmod +x /var/www/html/Tutorals/ReactJs/ReactCart/*.sh
```

### Q2: Port 8000 or 5173 is already in use
Check what process is using the port:
```bash
# Check port 8000
lsof -i :8000
# Check port 5173
lsof -i :5173
```
Terminate lingering processes:
```bash
pkill -f uvicorn
pkill -f vite
```

### Q3: How do I re-seed or wipe the database to its initial clean state?
Navigate to the backend directory and re-run `seed.py`:
```bash
cd /var/www/html/Tutorals/ReactJs/ReactCart/backend
./venv/bin/python3 seed.py
```

### Q4: My cart items were saved, but I want to clear them completely:
- While logged in, you can click **"Clear Cart"** on the [Shopping Cart page](http://localhost:5173/cart) or complete an order checkout.
- If you simply **sign out**, your active screen cart clears for privacy, but your items remain safely preserved in the database and will reappear as soon as you sign back in.

---

*Enjoy shopping and managing your ReactCart store!*

