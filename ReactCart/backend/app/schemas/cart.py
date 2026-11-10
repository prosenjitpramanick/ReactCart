from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class CartItemCreate(BaseModel):
    product_id: int
    quantity: int = 1

class CartItemUpdate(BaseModel):
    quantity: int

class CartSyncItem(BaseModel):
    product_id: int
    quantity: int = 1

class CartSyncRequest(BaseModel):
    items: List[CartSyncItem]

class CartItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    name: str
    slug: str
    price: float
    image_url: str
    stock: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

