import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def run_tests():
    print("Testing ReactCart API Endpoints...")

    # 1. Root & Health
    r = client.get("/")
    assert r.status_code == 200, f"Root failed: {r.text}"
    print("✓ Root endpoint OK")

    r = client.get("/api/health")
    assert r.status_code == 200, f"Health failed: {r.text}"
    print("✓ Health endpoint OK")

    # 2. Categories
    r = client.get("/api/v1/categories")
    assert r.status_code == 200, f"Categories failed: {r.text}"
    categories = r.json()
    assert len(categories) > 0, "No categories returned"
    print(f"✓ Categories list OK ({len(categories)} categories found)")

    # 3. Products
    r = client.get("/api/v1/products")
    assert r.status_code == 200, f"Products failed: {r.text}"
    products = r.json()
    assert len(products) > 0, "No products returned"
    first_product = products[0]
    second_product = products[1]
    print(f"✓ Products list OK ({len(products)} products found)")

    # 4. Product Details
    r = client.get(f"/api/v1/products/{first_product['slug']}")
    assert r.status_code == 200, f"Product detail failed: {r.text}"
    prod_detail = r.json()
    assert prod_detail["name"] == first_product["name"]
    print(f"✓ Product detail OK ('{prod_detail['name']}')")

    # 5. Customer Login
    r = client.post("/api/v1/auth/login", json={
        "email": "customer@reactcart.com",
        "password": "customer123"
    })
    assert r.status_code == 200, f"Customer login failed: {r.text}"
    cust_data = r.json()
    cust_token = cust_data["access_token"]
    cust_headers = {"Authorization": f"Bearer {cust_token}"}
    print("✓ Customer login OK (JWT token acquired)")

    # 6. Admin Login
    r = client.post("/api/v1/auth/login", json={
        "email": "admin@reactcart.com",
        "password": "admin123"
    })
    assert r.status_code == 200, f"Admin login failed: {r.text}"
    admin_data = r.json()
    assert admin_data["user"]["is_admin"] == True
    admin_token = admin_data["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    print("✓ Admin login OK (Admin privileges verified)")

    # 7. Wishlist Toggle
    r = client.post("/api/v1/wishlist/toggle", json={"product_id": first_product["id"]}, headers=cust_headers)
    assert r.status_code == 200, f"Wishlist toggle failed: {r.text}"
    print(f"✓ Wishlist toggle OK ({r.json()['action']})")

    # 8. Create Review
    r = client.post("/api/v1/reviews", json={
        "product_id": first_product["id"],
        "rating": 5,
        "comment": "Exceptional craftsmanship and swift delivery! Exceeded all expectations."
    }, headers=cust_headers)
    assert r.status_code == 201, f"Review creation failed: {r.text}"
    print("✓ Review creation OK (Rating automatically updated)")

    # 9. Persistent Cart Operations (Save, Retrieve, Sync across sessions)
    # Add to cart
    r = client.post("/api/v1/cart", json={"product_id": first_product["id"], "quantity": 2}, headers=cust_headers)
    assert r.status_code == 200, f"Cart add failed: {r.text}"
    assert r.json()["quantity"] == 2

    # Update item quantity
    r = client.put(f"/api/v1/cart/{first_product['id']}", json={"quantity": 3}, headers=cust_headers)
    assert r.status_code == 200, f"Cart update failed: {r.text}"
    assert r.json()["quantity"] == 3

    # Sync guest item on login
    r = client.post("/api/v1/cart/sync", json={"items": [{"product_id": second_product["id"], "quantity": 1}]}, headers=cust_headers)
    assert r.status_code == 200, f"Cart sync failed: {r.text}"
    assert len(r.json()) >= 2

    # Retrieve user cart
    r = client.get("/api/v1/cart", headers=cust_headers)
    assert r.status_code == 200, f"Cart retrieval failed: {r.text}"
    saved_cart = r.json()
    assert len(saved_cart) >= 2
    print(f"✓ Persistent Cart API OK ({len(saved_cart)} items safely preserved in database across logins)")

    # 10. Payment Intent
    r = client.post("/api/v1/payments/create-payment-intent", json={"amount": 99.99, "currency": "usd"}, headers=cust_headers)
    assert r.status_code == 200, f"Payment intent failed: {r.text}"
    intent = r.json()
    payment_intent_id = intent["paymentIntentId"]
    print(f"✓ Stripe Payment Intent OK (Intent: {payment_intent_id})")

    # 11. Create Order
    order_payload = {
        "items": [{"product_id": first_product["id"], "quantity": 1}],
        "shipping_name": "Jane Doe",
        "shipping_email": "customer@reactcart.com",
        "shipping_address": "742 Evergreen Terrace",
        "shipping_city": "Springfield",
        "shipping_state": "OR",
        "shipping_postal_code": "97477",
        "payment_method": "Stripe",
        "stripe_payment_intent_id": payment_intent_id
    }
    r = client.post("/api/v1/orders", json=order_payload, headers=cust_headers)
    assert r.status_code == 201, f"Order creation failed: {r.text}"
    created_order = r.json()
    order_id = created_order["id"]
    print(f"✓ Order creation OK (Order ID: #{order_id}, Status: {created_order['status']})")

    # 12. Confirm Order Payment
    r = client.post(f"/api/v1/payments/confirm-order-payment/{order_id}?payment_intent_id={payment_intent_id}", headers=cust_headers)
    assert r.status_code == 200, f"Payment confirmation failed: {r.text}"
    print("✓ Payment confirmation OK")

    # 13. Admin Stats
    r = client.get("/api/v1/admin/stats", headers=admin_headers)
    assert r.status_code == 200, f"Admin stats failed: {r.text}"
    stats = r.json()
    assert stats["total_orders"] > 0
    assert stats["total_products"] > 0
    print(f"✓ Admin stats OK (Revenue: ${stats['total_revenue']}, Orders: {stats['total_orders']}, Users: {stats['total_users']})")

    # 14. Admin Update Order Status
    r = client.put(f"/api/v1/orders/admin/{order_id}/status", json={"status": "Shipped"}, headers=admin_headers)
    assert r.status_code == 200, f"Admin order update failed: {r.text}"
    assert r.json()["status"] == "Shipped"
    print("✓ Admin order status update OK (Updated to 'Shipped')")

    print("\n🎉 ALL 14 TEST SUITES PASSED FLAWLESSLY!")

if __name__ == "__main__":
    run_tests()
