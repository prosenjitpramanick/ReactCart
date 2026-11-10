from pydantic import BaseModel
from datetime import datetime
from app.schemas.product import ProductResponse

class WishlistToggle(BaseModel):
    product_id: int

class WishlistResponse(BaseModel):
    id: int
    user_id: int
    product_id: int
    created_at: datetime
    product: ProductResponse

    class Config:
        from_attributes = True

