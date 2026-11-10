import re
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc
from app.core.database import get_db
from app.core.security import get_current_admin_user, get_current_user_optional
from app.models.product import Product
from app.models.category import Category
from app.models.review import Review
from app.models.wishlist import Wishlist
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse, ProductDetailResponse
from app.schemas.category import CategoryResponse
from app.schemas.review import ReviewResponse, ReviewUser

router = APIRouter(prefix="/products", tags=["Products"])

def generate_slug(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    return re.sub(r'[-\s]+', '-', text)

@router.get("", response_model=List[ProductResponse])
def get_products(
    category: Optional[str] = None,
    featured: Optional[bool] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: Optional[str] = "newest",
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    query = db.query(Product)

    if category:
        if category.isdigit():
            query = query.filter(Product.category_id == int(category))
        else:
            cat = db.query(Category).filter(Category.slug == category).first()
            if cat:
                query = query.filter(Product.category_id == cat.id)
            else:
                return []

    if featured is not None:
        query = query.filter(Product.is_featured == featured)

    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            or_(
                Product.name.ilike(search_pattern),
                Product.description.ilike(search_pattern)
            )
        )

    if min_price is not None:
        query = query.filter(Product.price >= min_price)

    if max_price is not None:
        query = query.filter(Product.price <= max_price)

    # Sorting
    if sort_by == "price_asc":
        query = query.order_by(asc(Product.price))
    elif sort_by == "price_desc":
        query = query.order_by(desc(Product.price))
    elif sort_by == "rating":
        query = query.order_by(desc(Product.rating), desc(Product.num_reviews))
    elif sort_by == "popular":
        query = query.order_by(desc(Product.num_reviews))
    else:  # newest
        query = query.order_by(desc(Product.created_at))

    products = query.offset(offset).limit(limit).all()
    return products

@router.get("/featured", response_model=List[ProductResponse])
def get_featured_products(limit: int = 8, db: Session = Depends(get_db)):
    products = db.query(Product).filter(Product.is_featured == True).limit(limit).all()
    if not products:
        products = db.query(Product).order_by(desc(Product.rating)).limit(limit).all()
    return products

@router.get("/{slug_or_id}", response_model=ProductDetailResponse)
def get_product(
    slug_or_id: str,
    current_user = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    if slug_or_id.isdigit():
        product = db.query(Product).filter(Product.id == int(slug_or_id)).first()
    else:
        product = db.query(Product).filter(Product.slug == slug_or_id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Fetch reviews
    reviews = db.query(Review).filter(Review.product_id == product.id).order_by(desc(Review.created_at)).all()
    review_responses = []
    for r in reviews:
        review_responses.append(ReviewResponse(
            id=r.id,
            user_id=r.user_id,
            product_id=r.product_id,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at,
            user=ReviewUser(id=r.user.id, name=r.user.name, avatar=r.user.avatar) if r.user else None
        ))

    is_wishlisted = False
    if current_user:
        is_wishlisted = db.query(Wishlist).filter(
            Wishlist.user_id == current_user.id,
            Wishlist.product_id == product.id
        ).first() is not None

    cat_resp = CategoryResponse(
        id=product.category.id,
        name=product.category.name,
        slug=product.category.slug,
        description=product.category.description,
        image_url=product.category.image_url,
        created_at=product.category.created_at
    ) if product.category else None

    return ProductDetailResponse(
        id=product.id,
        name=product.name,
        slug=product.slug,
        description=product.description,
        price=product.price,
        original_price=product.original_price,
        stock=product.stock,
        image_url=product.image_url,
        category_id=product.category_id,
        is_featured=product.is_featured,
        rating=product.rating,
        num_reviews=product.num_reviews,
        created_at=product.created_at,
        updated_at=product.updated_at,
        category=cat_resp,
        reviews=review_responses,
        is_wishlisted=is_wishlisted
    )

@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    prod_in: ProductCreate,
    admin = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    category = db.query(Category).filter(Category.id == prod_in.category_id).first()
    if not category:
        raise HTTPException(status_code=400, detail="Invalid category ID")

    base_slug = prod_in.slug or generate_slug(prod_in.name)
    slug = base_slug
    counter = 1
    while db.query(Product).filter(Product.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    product = Product(
        name=prod_in.name,
        slug=slug,
        description=prod_in.description,
        price=prod_in.price,
        original_price=prod_in.original_price,
        stock=prod_in.stock,
        image_url=prod_in.image_url,
        category_id=prod_in.category_id,
        is_featured=prod_in.is_featured
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product

@router.put("/{id}", response_model=ProductResponse)
def update_product(
    id: int,
    prod_in: ProductUpdate,
    admin = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if prod_in.category_id is not None:
        category = db.query(Category).filter(Category.id == prod_in.category_id).first()
        if not category:
            raise HTTPException(status_code=400, detail="Invalid category ID")
        product.category_id = prod_in.category_id

    if prod_in.name is not None:
        product.name = prod_in.name
    if prod_in.slug is not None:
        product.slug = prod_in.slug
    if prod_in.description is not None:
        product.description = prod_in.description
    if prod_in.price is not None:
        product.price = prod_in.price
    if prod_in.original_price is not None:
        product.original_price = prod_in.original_price
    if prod_in.stock is not None:
        product.stock = prod_in.stock
    if prod_in.image_url is not None:
        product.image_url = prod_in.image_url
    if prod_in.is_featured is not None:
        product.is_featured = prod_in.is_featured

    db.commit()
    db.refresh(product)
    return product

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    id: int,
    admin = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return None

