from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.cart import CartItem
from app.models.product import Product
from app.models.user import User
from app.schemas.cart import CartItemCreate, CartItemUpdate, CartSyncRequest, CartItemResponse

router = APIRouter(prefix="/cart", tags=["Cart"])

def format_cart_item(item: CartItem) -> dict:
    return {
        "id": item.id,
        "product_id": item.product_id,
        "quantity": item.quantity,
        "name": item.product.name if item.product else "Unknown Product",
        "slug": item.product.slug if item.product else "",
        "price": item.product.price if item.product else 0.0,
        "image_url": item.product.image_url if item.product else "",
        "stock": item.product.stock if item.product else 0,
        "created_at": item.created_at,
        "updated_at": item.updated_at
    }

@router.get("", response_model=List[CartItemResponse])
def get_user_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    # Filter out items where product may have been deleted
    valid_items = [item for item in items if item.product is not None]
    return [format_cart_item(item) for item in valid_items]

@router.post("", response_model=CartItemResponse)
def add_to_cart(
    cart_in: CartItemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == cart_in.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    existing = db.query(CartItem).filter(
        CartItem.user_id == current_user.id,
        CartItem.product_id == cart_in.product_id
    ).first()

    if existing:
        new_quantity = existing.quantity + cart_in.quantity
        if product.stock < new_quantity:
            new_quantity = product.stock
        existing.quantity = max(1, new_quantity)
        db.commit()
        db.refresh(existing)
        return format_cart_item(existing)
    else:
        qty = min(cart_in.quantity, product.stock if product.stock > 0 else 1)
        new_item = CartItem(
            user_id=current_user.id,
            product_id=cart_in.product_id,
            quantity=max(1, qty)
        )
        db.add(new_item)
        db.commit()
        db.refresh(new_item)
        return format_cart_item(new_item)

@router.put("/{product_id}", response_model=CartItemResponse)
def update_cart_item(
    product_id: int,
    cart_in: CartItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(CartItem).filter(
        CartItem.user_id == current_user.id,
        CartItem.product_id == product_id
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    if cart_in.quantity <= 0:
        db.delete(item)
        db.commit()
        raise HTTPException(status_code=204, detail="Item removed")

    product = db.query(Product).filter(Product.id == product_id).first()
    max_stock = product.stock if product else 999
    item.quantity = min(cart_in.quantity, max_stock)
    db.commit()
    db.refresh(item)
    return format_cart_item(item)

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_cart(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(CartItem).filter(
        CartItem.user_id == current_user.id,
        CartItem.product_id == product_id
    ).first()

    if item:
        db.delete(item)
        db.commit()
    return None

@router.post("/sync", response_model=List[CartItemResponse])
def sync_cart(
    sync_data: CartSyncRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Merges local guest cart items into the user's permanent account cart upon login.
    """
    for incoming in sync_data.items:
        product = db.query(Product).filter(Product.id == incoming.product_id).first()
        if not product:
            continue

        existing = db.query(CartItem).filter(
            CartItem.user_id == current_user.id,
            CartItem.product_id == incoming.product_id
        ).first()

        if existing:
            # Keep the larger quantity or sum capped at stock
            merged_qty = max(existing.quantity, incoming.quantity)
            existing.quantity = min(merged_qty, product.stock if product.stock > 0 else 1)
        else:
            qty = min(incoming.quantity, product.stock if product.stock > 0 else 1)
            new_item = CartItem(
                user_id=current_user.id,
                product_id=incoming.product_id,
                quantity=max(1, qty)
            )
            db.add(new_item)

    db.commit()

    # Return refreshed user cart
    items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    valid_items = [item for item in items if item.product is not None]
    return [format_cart_item(item) for item in valid_items]

@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def clear_user_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()
    return None

