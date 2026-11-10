from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.core.database import get_db
from app.core.security import get_current_user, get_current_admin_user
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.user import User
from app.schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    order_in: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not order_in.items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total_amount = 0.0
    items_to_create = []

    for item in order_in.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product ID {item.product_id} not found")
        
        if product.stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough stock for '{product.name}'. Available: {product.stock}, Requested: {item.quantity}"
            )
        
        line_total = product.price * item.quantity
        total_amount += line_total

        # Deduct stock
        product.stock -= item.quantity

        items_to_create.append(OrderItem(
            product_id=product.id,
            product_name=product.name,
            price=product.price,
            quantity=item.quantity,
            image_url=product.image_url
        ))

    shipping_fee = 0.0 if total_amount >= 100.0 else 10.0
    tax_amount = round(total_amount * 0.08, 2)
    grand_total = round(total_amount + shipping_fee + tax_amount, 2)

    new_order = Order(
        user_id=current_user.id,
        total_amount=grand_total,
        shipping_fee=shipping_fee,
        tax_amount=tax_amount,
        status="Processing" if order_in.stripe_payment_intent_id else "Pending",
        payment_status="Paid" if order_in.stripe_payment_intent_id else "Pending",
        payment_method=order_in.payment_method,
        stripe_payment_intent_id=order_in.stripe_payment_intent_id,
        shipping_name=order_in.shipping_name,
        shipping_email=order_in.shipping_email,
        shipping_address=order_in.shipping_address,
        shipping_city=order_in.shipping_city,
        shipping_state=order_in.shipping_state,
        shipping_postal_code=order_in.shipping_postal_code,
        shipping_country=order_in.shipping_country,
        shipping_phone=order_in.shipping_phone,
        items=items_to_create
    )

    db.add(new_order)
    # Clear persistent cart items for this user
    from app.models.cart import CartItem
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()
    db.refresh(new_order)
    return new_order

@router.get("/my-orders", response_model=List[OrderResponse])
def get_my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    orders = db.query(Order).filter(Order.user_id == current_user.id).order_by(desc(Order.created_at)).all()
    return orders

@router.get("/admin/all", response_model=List[OrderResponse])
def admin_get_all_orders(
    admin: User = Depends(get_current_admin_user),
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Order)
    if status:
        query = query.filter(Order.status == status)
    orders = query.order_by(desc(Order.created_at)).all()
    return orders

@router.get("/{id}", response_model=OrderResponse)
def get_order_by_id(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
    
    return order

@router.put("/admin/{id}/status", response_model=OrderResponse)
def update_order_status(
    id: int,
    status_update: OrderStatusUpdate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if status_update.status:
        order.status = status_update.status
    if status_update.payment_status:
        order.payment_status = status_update.payment_status

    db.commit()
    db.refresh(order)
    return order

