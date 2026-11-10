from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = 1

class OrderItemResponse(BaseModel):
    id: int
    product_id: Optional[int]
    product_name: str
    price: float
    quantity: int
    image_url: Optional[str]

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    shipping_name: str
    shipping_email: EmailStr
    shipping_address: str
    shipping_city: str
    shipping_state: str
    shipping_postal_code: str
    shipping_country: str = "United States"
    shipping_phone: Optional[str] = None
    payment_method: str = "stripe"
    stripe_payment_intent_id: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    status: Optional[str] = None
    payment_status: Optional[str] = None

class OrderResponse(BaseModel):
    id: int
    user_id: int
    total_amount: float
    shipping_fee: float
    tax_amount: float
    status: str
    payment_status: str
    payment_method: str
    stripe_payment_intent_id: Optional[str] = None
    shipping_name: str
    shipping_email: str
    shipping_address: str
    shipping_city: str
    shipping_state: str
    shipping_postal_code: str
    shipping_country: str
    shipping_phone: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True

class PaymentIntentRequest(BaseModel):
    amount: float  # In dollars
    currency: str = "usd"

