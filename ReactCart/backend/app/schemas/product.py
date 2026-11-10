from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.schemas.category import CategoryResponse
from app.schemas.review import ReviewResponse

class ProductBase(BaseModel):
    name: str
    slug: Optional[str] = None
    description: str
    price: float
    original_price: Optional[float] = None
    stock: int = 0
    image_url: str
    category_id: int
    is_featured: bool = False

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    original_price: Optional[float] = None
    stock: Optional[int] = None
    image_url: Optional[str] = None
    category_id: Optional[int] = None
    is_featured: Optional[bool] = None

class ProductResponse(ProductBase):
    id: int
    slug: str
    rating: float = 0.0
    num_reviews: int = 0
    created_at: datetime
    updated_at: datetime
    category: Optional[CategoryResponse] = None

    class Config:
        from_attributes = True

class ProductDetailResponse(ProductResponse):
    reviews: List[ReviewResponse] = []
    is_wishlisted: Optional[bool] = False

    class Config:
        from_attributes = True

