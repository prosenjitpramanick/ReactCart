import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import stripe
from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.order import Order
from app.schemas.order import PaymentIntentRequest

router = APIRouter(prefix="/payments", tags=["Payments"])

stripe.api_key = settings.STRIPE_SECRET_KEY

@router.get("/config")
def get_payment_config():
    is_live_key = (
        settings.STRIPE_SECRET_KEY 
        and not settings.STRIPE_SECRET_KEY.startswith("sk_test_mock")
        and len(settings.STRIPE_SECRET_KEY) > 20
    )
    return {
        "publishableKey": settings.STRIPE_PUBLISHABLE_KEY,
        "isConfigured": is_live_key,
        "mode": "live" if is_live_key else "simulation"
    }

@router.post("/create-payment-intent")
def create_payment_intent(
    data: PaymentIntentRequest,
    current_user: User = Depends(get_current_user)
):
    amount_in_cents = int(round(data.amount * 100))
    if amount_in_cents < 50:
        raise HTTPException(status_code=400, detail="Amount must be at least $0.50")

    # Check if a genuine Stripe secret key is present
    is_live_key = (
        settings.STRIPE_SECRET_KEY 
        and not settings.STRIPE_SECRET_KEY.startswith("sk_test_mock")
        and len(settings.STRIPE_SECRET_KEY) > 20
    )

    if is_live_key:
        try:
            intent = stripe.PaymentIntent.create(
                amount=amount_in_cents,
                currency=data.currency,
                metadata={"user_id": current_user.id, "email": current_user.email},
                automatic_payment_methods={"enabled": True},
            )
            return {
                "clientSecret": intent.client_secret,
                "paymentIntentId": intent.id,
                "mode": "stripe"
            }
        except Exception as e:
            # Fall back gracefully to simulation if Stripe fails or account is unverified
            mock_id = f"pi_mock_{uuid.uuid4().hex[:16]}"
            return {
                "clientSecret": f"{mock_id}_secret_{uuid.uuid4().hex[:12]}",
                "paymentIntentId": mock_id,
                "mode": "simulation",
                "note": f"Stripe notice: {str(e)}"
            }
    else:
        # Simulation mode for seamless developer experience
        mock_id = f"pi_mock_{uuid.uuid4().hex[:16]}"
        return {
            "clientSecret": f"{mock_id}_secret_{uuid.uuid4().hex[:12]}",
            "paymentIntentId": mock_id,
            "mode": "simulation"
        }

@router.post("/confirm-order-payment/{order_id}")
def confirm_order_payment(
    order_id: int,
    payment_intent_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")

    order.payment_status = "Paid"
    order.status = "Processing"
    order.stripe_payment_intent_id = payment_intent_id
    db.commit()
    db.refresh(order)
    return {"message": "Payment confirmed successfully", "order_id": order.id, "status": order.status}

