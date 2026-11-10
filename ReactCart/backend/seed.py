import os
import sys

# Ensure backend root is in PYTHONPATH
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, Base, engine
from app.core.security import get_password_hash
from app.models.user import User
from app.models.category import Category
from app.models.product import Product
from app.models.review import Review
from app.models.order import Order, OrderItem
from app.models.wishlist import Wishlist
from app.routers.reviews import update_product_rating

def seed_database():
    print("Recreating database schema at absolute path...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        print("Seeding Users...")
        # 1. Admin User
        admin_user = User(
            name="Alex Turner (Admin)",
            email="admin@reactcart.com",
            hashed_password=get_password_hash("admin123"),
            is_admin=True,
            avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
            phone="+1 (555) 019-2834",
            address="100 Silicon Blvd, Suite 400",
            city="San Francisco",
            state="CA",
            postal_code="94107",
            country="United States"
        )
        db.add(admin_user)

        # 2. Regular Customers
        customer_1 = User(
            name="Jane Doe",
            email="customer@reactcart.com",
            hashed_password=get_password_hash("customer123"),
            is_admin=False,
            avatar="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
            phone="+1 (555) 234-5678",
            address="742 Evergreen Terrace",
            city="Springfield",
            state="OR",
            postal_code="97477",
            country="United States"
        )
        customer_2 = User(
            name="Marcus Chen",
            email="marcus@example.com",
            hashed_password=get_password_hash("password123"),
            is_admin=False,
            avatar="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
            phone="+1 (555) 876-5432",
            address="456 Maple Avenue",
            city="Seattle",
            state="WA",
            postal_code="98101",
            country="United States"
        )
        customer_3 = User(
            name="Sarah Jenkins",
            email="sarah@example.com",
            hashed_password=get_password_hash("password123"),
            is_admin=False,
            avatar="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80",
            phone="+1 (555) 345-6789",
            address="120 Broadway Street",
            city="New York",
            state="NY",
            postal_code="10005",
            country="United States"
        )
        db.add_all([customer_1, customer_2, customer_3])
        db.commit()
        db.refresh(admin_user)
        db.refresh(customer_1)
        db.refresh(customer_2)
        db.refresh(customer_3)

        print("Seeding Categories...")
        categories_data = [
            {
                "name": "Electronics & Audio",
                "slug": "electronics",
                "description": "Cutting-edge headphones, speakers, gadgets, and personal electronics.",
                "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
            },
            {
                "name": "Fashion & Apparel",
                "slug": "fashion",
                "description": "Premium apparel, designer footwear, and contemporary urban wear.",
                "image_url": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=80"
            },
            {
                "name": "Home & Kitchen",
                "slug": "home-kitchen",
                "description": "Modern minimalist home essentials, cookware, and decorative lifestyle goods.",
                "image_url": "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=800&auto=format&fit=crop&q=80"
            },
            {
                "name": "Sports & Fitness",
                "slug": "sports-fitness",
                "description": "High-performance fitness gear, training equipment, and outdoor adventure accessories.",
                "image_url": "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80"
            },
            {
                "name": "Watches & Accessories",
                "slug": "watches-accessories",
                "description": "Timeless luxury watches, smart wristwear, leather wallets, and sunglasses.",
                "image_url": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80"
            },
            {
                "name": "Beauty & Personal Care",
                "slug": "beauty-care",
                "description": "Organic skincare regimens, natural oils, wellness treatments, and aromas.",
                "image_url": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80"
            },
            {
                "name": "Gaming & Tech",
                "slug": "gaming-tech",
                "description": "Pro-grade peripherals, mechanical keyboards, ergonomic mouse, and desk setups.",
                "image_url": "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80"
            },
            {
                "name": "Books & Stationery",
                "slug": "books-stationery",
                "description": "Hardcover design books, artisan leather notebooks, fountain pens, and desk organizers.",
                "image_url": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80"
            }
        ]

        cats_map = {}
        for cdata in categories_data:
            cat = Category(**cdata)
            db.add(cat)
            db.commit()
            db.refresh(cat)
            cats_map[cat.slug] = cat

        print("Seeding Products...")
        products_data = [
            # 1. Electronics
            {
                "category_id": cats_map["electronics"].id,
                "name": "Studio ANC Wireless Headphones",
                "slug": "studio-anc-wireless-headphones",
                "description": "Engineered for pure acoustics with active noise cancellation, 40-hour battery life, plush memory foam ear cushions, and ultra-low latency Bluetooth 5.3 connection.",
                "price": 249.99,
                "original_price": 299.99,
                "stock": 45,
                "image_url": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["electronics"].id,
                "name": "Nordic Minimalist Bluetooth Speaker",
                "slug": "nordic-minimalist-bluetooth-speaker",
                "description": "360-degree room-filling acoustic sound enveloped in warm woven fabric with tactile brass knobs and 24-hour battery reserve.",
                "price": 129.00,
                "original_price": 159.00,
                "stock": 30,
                "image_url": "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["electronics"].id,
                "name": "Mirrorless 4K Creator Camera",
                "slug": "mirrorless-4k-creator-camera",
                "description": "Compact interchangeable lens camera with 24.2 MP sensor, ultra-fast phase detection autofocus, cinematic 4K video recording, and flip touchscreen.",
                "price": 899.00,
                "original_price": 999.00,
                "stock": 12,
                "image_url": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["electronics"].id,
                "name": "True Wireless Noise-Cancelling Earbuds",
                "slug": "true-wireless-noise-cancelling-earbuds",
                "description": "Custom high-excursion driver delivering deep bass and crystal treble. IPX5 water resistance with wireless charging case providing 32 hours playtime.",
                "price": 149.50,
                "original_price": 179.99,
                "stock": 50,
                "image_url": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },

            # 2. Fashion
            {
                "category_id": cats_map["fashion"].id,
                "name": "Classic Vintage Denim Jacket",
                "slug": "classic-vintage-denim-jacket",
                "description": "Constructed from 100% sustainable heavy-weight organic denim with a soft washed vintage patina, antique copper rivets, and relaxed silhouette.",
                "price": 89.00,
                "original_price": 120.00,
                "stock": 50,
                "image_url": "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["fashion"].id,
                "name": "Minimalist Streetwear Sneaker",
                "slug": "minimalist-streetwear-sneaker",
                "description": "Handcrafted Italian full-grain nappa leather sneakers with an ergonomic cushioned insole, reinforced cupsole, and subtle gold foil branding.",
                "price": 165.00,
                "original_price": 195.00,
                "stock": 35,
                "image_url": "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["fashion"].id,
                "name": "Merino Wool Thermal Knit Sweater",
                "slug": "merino-wool-thermal-knit-sweater",
                "description": "Spun from 100% extrafine Australian merino wool. Exceptionally breathable, naturally odor-resistant, and cozy for all seasons.",
                "price": 75.00,
                "original_price": 95.00,
                "stock": 40,
                "image_url": "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },
            {
                "category_id": cats_map["fashion"].id,
                "name": "Water-Repellent Commuter Trench Coat",
                "slug": "water-repellent-commuter-trench-coat",
                "description": "Modern tailored storm coat with sealed seams, double-breasted closure, storm flap, and breathable interior lining designed for rainy commutes.",
                "price": 198.00,
                "original_price": 240.00,
                "stock": 22,
                "image_url": "https://images.unsplash.com/photo-1544441893-675973e31985?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },

            # 3. Home & Kitchen
            {
                "category_id": cats_map["home-kitchen"].id,
                "name": "Artisan Pour-Over Ceramic Coffee Set",
                "slug": "artisan-pour-over-ceramic-coffee-set",
                "description": "Hand-thrown matte ceramic dripper, heat-resistant borosilicate glass carafe, and ergonomic wooden stand. Extract deep, complex coffee flavor profiles with elegance.",
                "price": 58.00,
                "original_price": 68.00,
                "stock": 28,
                "image_url": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["home-kitchen"].id,
                "name": "Japanese Damascus Steel Chef Knife",
                "slug": "japanese-damascus-steel-chef-knife",
                "description": "67-layer hammered Damascus VG-10 steel blade with razor-sharp 15-degree edge and moisture-proof Pakkawood ergonomic handle.",
                "price": 135.00,
                "original_price": 169.00,
                "stock": 18,
                "image_url": "https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["home-kitchen"].id,
                "name": "Cast Iron Dutch Oven 5.5 Qt",
                "slug": "cast-iron-dutch-oven-5-5-qt",
                "description": "Heavy-duty enameled cast iron delivers superior heat retention and uniform heat distribution. Perfect for sourdough baking, braises, and stews.",
                "price": 110.00,
                "original_price": 140.00,
                "stock": 25,
                "image_url": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },
            {
                "category_id": cats_map["home-kitchen"].id,
                "name": "Ambient Smart Desk Lamp",
                "slug": "ambient-smart-desk-lamp",
                "description": "Circadian rhythm adaptive lighting, stepless color temperature adjustment, touch control panel, and built-in fast Qi wireless charging pad.",
                "price": 64.99,
                "original_price": 79.99,
                "stock": 55,
                "image_url": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },

            # 4. Sports & Fitness
            {
                "category_id": cats_map["sports-fitness"].id,
                "name": "Pro Yoga Mat with Alignment System",
                "slug": "pro-yoga-mat-with-alignment-system",
                "description": "Eco-friendly natural tree rubber with sweat-activated non-slip surface, laser-etched alignment markings, and 5mm high-density joint cushioning.",
                "price": 49.99,
                "original_price": 65.00,
                "stock": 60,
                "image_url": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },
            {
                "category_id": cats_map["sports-fitness"].id,
                "name": "Thermal Insulated Stainless Steel Bottle",
                "slug": "thermal-insulated-stainless-steel-bottle",
                "description": "Double-wall vacuum insulation keeps liquids cold for 24 hours or steaming hot for 12 hours. Sweat-free powder coat exterior with leakproof cap.",
                "price": 28.50,
                "original_price": 35.00,
                "stock": 90,
                "image_url": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },
            {
                "category_id": cats_map["sports-fitness"].id,
                "name": "Adjustable Smart Dumbbell Set",
                "slug": "adjustable-smart-dumbbell-set",
                "description": "Quick-turn handle selects weights from 5 to 52.5 lbs in seconds. Replaces 15 sets of dumbbells with space-saving compact trays.",
                "price": 329.00,
                "original_price": 399.00,
                "stock": 15,
                "image_url": "https://images.unsplash.com/photo-1586401100295-7a8096fd231a?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },

            # 5. Watches & Accessories
            {
                "category_id": cats_map["watches-accessories"].id,
                "name": "Heritage Automatic Chronograph",
                "slug": "heritage-automatic-chronograph",
                "description": "Precision 24-jewel automatic mechanical movement, scratch-resistant sapphire crystal dome, 316L stainless steel casing, and Horween leather strap.",
                "price": 389.00,
                "original_price": 450.00,
                "stock": 14,
                "image_url": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["watches-accessories"].id,
                "name": "Polarized Titanium Sunglasses",
                "slug": "polarized-titanium-sunglasses",
                "description": "Featherlight aerospace titanium frame with 100% UV400 anti-reflective polarized lenses, reducing glare while maximizing crisp color contrast.",
                "price": 115.00,
                "original_price": 145.00,
                "stock": 22,
                "image_url": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },
            {
                "category_id": cats_map["watches-accessories"].id,
                "name": "Hand-stitched Bifold Leather Wallet",
                "slug": "hand-stitched-bifold-leather-wallet",
                "description": "Full-grain vegetable-tanned leather that develops an exquisite golden patina with age. RFID-blocking interior with 8 card slots.",
                "price": 54.00,
                "original_price": 68.00,
                "stock": 45,
                "image_url": "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },

            # 6. Beauty & Care
            {
                "category_id": cats_map["beauty-care"].id,
                "name": "Botanical Radiance Facial Oil",
                "slug": "botanical-radiance-facial-oil",
                "description": "Cold-pressed rosehip, squalane, and jojoba seed oils infused with Vitamin C and E for intense hydration and youthful glow.",
                "price": 42.00,
                "original_price": 52.00,
                "stock": 38,
                "image_url": "https://images.unsplash.com/photo-1608248597359-52e69450a581?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["beauty-care"].id,
                "name": "Ultrasonic Aromatherapy Diffuser",
                "slug": "ultrasonic-aromatherapy-diffuser",
                "description": "Quiet cool-mist ultrasonic technology encased in natural ceramic stone. 7 soothing LED ambient colors with auto shut-off safety.",
                "price": 38.99,
                "original_price": 49.99,
                "stock": 40,
                "image_url": "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },

            # 7. Gaming & Tech
            {
                "category_id": cats_map["gaming-tech"].id,
                "name": "Precision Mechanical Gaming Keyboard",
                "slug": "precision-mechanical-gaming-keyboard",
                "description": "Hot-swappable mechanical switches, custom PBT dye-sub keycaps, sound dampening silicone gasket, and customizable per-key RGB backlighting.",
                "price": 119.50,
                "original_price": 139.50,
                "stock": 25,
                "image_url": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            },
            {
                "category_id": cats_map["gaming-tech"].id,
                "name": "Wireless Ergonomic Precision Mouse",
                "slug": "wireless-ergonomic-precision-mouse",
                "description": "Sculpted ergonomic thumb rest, hyper-fast magnetic scroll wheel, 8000 DPI sensor tracks on glass, and multi-device Bluetooth switching.",
                "price": 99.00,
                "original_price": 119.00,
                "stock": 35,
                "image_url": "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },
            {
                "category_id": cats_map["gaming-tech"].id,
                "name": "Minimalist Felt Desk Pad Mat",
                "slug": "minimalist-felt-desk-pad-mat",
                "description": "Premium double-layer natural wool felt and anti-slip silicone backing. Protects desk surfaces while dampening keyboard sound.",
                "price": 26.00,
                "original_price": 34.00,
                "stock": 80,
                "image_url": "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },

            # 8. Books & Stationery
            {
                "category_id": cats_map["books-stationery"].id,
                "name": "Refillable Leather Travel Journal",
                "slug": "refillable-leather-travel-journal",
                "description": "Crazy horse leather bound notebook with thick 120gsm bleed-proof archival cream paper. Includes brass pen clip and zipper pouch.",
                "price": 32.00,
                "original_price": 40.00,
                "stock": 50,
                "image_url": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80",
                "is_featured": False
            },
            {
                "category_id": cats_map["books-stationery"].id,
                "name": "Solid Brass Executive Fountain Pen",
                "slug": "solid-brass-executive-fountain-pen",
                "description": "Precision weighted solid raw brass fountain pen with stainless steel fine nib. Glides effortlessly across all paper textures.",
                "price": 68.00,
                "original_price": 85.00,
                "stock": 24,
                "image_url": "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&auto=format&fit=crop&q=80",
                "is_featured": True
            }
        ]

        prods_created = []
        for pdata in products_data:
            prod = Product(**pdata)
            db.add(prod)
            db.commit()
            db.refresh(prod)
            prods_created.append(prod)

        print("Seeding Reviews...")
        reviews_data = [
            (customer_1.id, prods_created[0].id, 5, "Remarkable soundstage! The active noise cancellation creates a serene focus zone in loud coffee shops and airplanes."),
            (customer_2.id, prods_created[0].id, 4, "Extremely comfortable ear pads for long working sessions. Battery lasts nearly the whole work week without charging."),
            (customer_1.id, prods_created[1].id, 5, "Fabulous design. Sits elegantly on our bookshelf and sounds much richer than speakers twice its size."),
            (customer_2.id, prods_created[2].id, 5, "Autofocus tracking is lightning quick and colors straight out of the sensor are gorgeous. Great purchase!"),
            (customer_1.id, prods_created[4].id, 5, "Top quality denim. The wash has a genuine vintage aesthetic and feels durable yet soft."),
            (customer_2.id, prods_created[5].id, 5, "Butter-soft leather and extremely comfortable right out of the box with zero blister break-in period."),
            (customer_1.id, prods_created[8].id, 5, "The morning coffee ritual has reached another level. Super easy to clean and looks stunning."),
            (customer_2.id, prods_created[9].id, 5, "Insanely sharp knife! Slices through ripe tomatoes and meat with zero resistance. Feels balanced in hand."),
            (customer_1.id, prods_created[15].id, 5, "A true horological gem. The sweeping second hand and display caseback make this look like a four-figure timepiece."),
            (customer_3.id, prods_created[18].id, 5, "Leaves skin glowing and soft without any greasy residue. Scent is heavenly natural rosehip."),
            (customer_3.id, prods_created[20].id, 5, "Keycaps feel tactile and typing sounds thocky and satisfying. Excellent gaming response."),
            (customer_2.id, prods_created[24].id, 5, "Solid brass pen has great heft. Ink flows smoothly without skipping.")
        ]

        for u_id, p_id, rating, comment in reviews_data:
            rev = Review(user_id=u_id, product_id=p_id, rating=rating, comment=comment)
            db.add(rev)
            db.commit()

        # Recalculate ratings
        for prod in prods_created:
            update_product_rating(prod.id, db)

        print("Seeding Sample Orders...")
        # Order 1
        order1 = Order(
            user_id=customer_1.id,
            total_amount=249.99,
            shipping_fee=0.0,
            tax_amount=20.00,
            status="Delivered",
            payment_status="Paid",
            payment_method="Stripe",
            stripe_payment_intent_id="pi_mock_seed_sample_001",
            shipping_name="Jane Doe",
            shipping_email="customer@reactcart.com",
            shipping_address="742 Evergreen Terrace",
            shipping_city="Springfield",
            shipping_state="OR",
            shipping_postal_code="97477",
            shipping_country="United States",
            shipping_phone="+1 (555) 234-5678"
        )
        db.add(order1)
        db.commit()
        db.refresh(order1)

        db.add(OrderItem(
            order_id=order1.id,
            product_id=prods_created[0].id,
            product_name=prods_created[0].name,
            price=prods_created[0].price,
            quantity=1,
            image_url=prods_created[0].image_url
        ))

        # Order 2
        order2 = Order(
            user_id=customer_2.id,
            total_amount=193.00,
            shipping_fee=0.0,
            tax_amount=15.44,
            status="Processing",
            payment_status="Paid",
            payment_method="Stripe",
            stripe_payment_intent_id="pi_mock_seed_sample_002",
            shipping_name="Marcus Chen",
            shipping_email="marcus@example.com",
            shipping_address="456 Maple Avenue",
            shipping_city="Seattle",
            shipping_state="WA",
            shipping_postal_code="98101",
            shipping_country="United States",
            shipping_phone="+1 (555) 876-5432"
        )
        db.add(order2)
        db.commit()
        db.refresh(order2)

        db.add(OrderItem(
            order_id=order2.id,
            product_id=prods_created[5].id,
            product_name=prods_created[5].name,
            price=prods_created[5].price,
            quantity=1,
            image_url=prods_created[5].image_url
        ))
        db.commit()

        # Wishlist sample
        db.add(Wishlist(user_id=customer_1.id, product_id=prods_created[2].id))
        db.add(Wishlist(user_id=customer_1.id, product_id=prods_created[8].id))
        db.commit()

        print(f"Database seeded successfully with {len(categories_data)} categories and {len(products_data)} products!")
        print("Demo Admin credentials: email=admin@reactcart.com | password=admin123")
        print("Demo Customer credentials: email=customer@reactcart.com | password=customer123")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
