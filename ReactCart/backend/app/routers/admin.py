from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.core.database import get_db
from app.core.security import get_current_admin_user
from app.models.user import User
from app.models.product import Product
from app.models.order import Order, OrderItem
from app.models.category import Category
from app.models.review import Review
from app.schemas.user import UserResponse
from app.schemas.order import OrderResponse

router = APIRouter(prefix="/admin", tags=["Admin Management"])

@router.get("/stats")
def get_admin_stats(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    total_revenue = db.query(func.sum(Order.total_amount)).filter(Order.payment_status == "Paid").scalar() or 0.0
    total_orders = db.query(Order).count()
    pending_orders = db.query(Order).filter(Order.status == "Pending").count()
    processing_orders = db.query(Order).filter(Order.status == "Processing").count()
    total_products = db.query(Product).count()
    total_users = db.query(User).count()
    total_reviews = db.query(Review).count()

    # Recent 5 orders
    recent_orders = db.query(Order).order_by(desc(Order.created_at)).limit(5).all()

    # Sales by category
    category_stats = []
    categories = db.query(Category).all()
    for cat in categories:
        prod_ids = [p.id for p in cat.products]
        if prod_ids:
            cat_sales = db.query(func.sum(OrderItem.price * OrderItem.quantity)).filter(
                OrderItem.product_id.in_(prod_ids)
            ).scalar() or 0.0
            category_stats.append({
                "category_id": cat.id,
                "category_name": cat.name,
                "sales": round(float(cat_sales), 2),
                "product_count": len(prod_ids)
            })

    return {
        "total_revenue": round(float(total_revenue), 2),
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "processing_orders": processing_orders,
        "total_products": total_products,
        "total_users": total_users,
        "total_reviews": total_reviews,
        "recent_orders": [OrderResponse.from_orm(o) for o in recent_orders],
        "category_stats": category_stats
    }

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    users = db.query(User).order_by(desc(User.created_at)).all()
    return users

@router.put("/users/{user_id}/toggle-admin")
def toggle_user_admin(
    user_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot alter your own administrator privileges")

    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    target_user.is_admin = not target_user.is_admin
    db.commit()
    db.refresh(target_user)
    return {"message": f"User '{target_user.name}' admin status changed to {target_user.is_admin}", "is_admin": target_user.is_admin}

@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    db.delete(user)
    db.commit()
    return None

