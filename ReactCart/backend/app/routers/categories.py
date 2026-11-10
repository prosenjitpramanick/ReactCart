import re
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_admin_user
from app.models.category import Category
from app.models.product import Product
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse

router = APIRouter(prefix="/categories", tags=["Categories"])

def generate_slug(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    return re.sub(r'[-\s]+', '-', text)

@router.get("", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(Category).all()
    result = []
    for cat in categories:
        count = db.query(Product).filter(Product.category_id == cat.id).count()
        item = CategoryResponse(
            id=cat.id,
            name=cat.name,
            slug=cat.slug,
            description=cat.description,
            image_url=cat.image_url,
            created_at=cat.created_at,
            product_count=count
        )
        result.append(item)
    return result

@router.get("/{slug_or_id}", response_model=CategoryResponse)
def get_category(slug_or_id: str, db: Session = Depends(get_db)):
    if slug_or_id.isdigit():
        category = db.query(Category).filter(Category.id == int(slug_or_id)).first()
    else:
        category = db.query(Category).filter(Category.slug == slug_or_id).first()
    
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    count = db.query(Product).filter(Product.category_id == category.id).count()
    return CategoryResponse(
        id=category.id,
        name=category.name,
        slug=category.slug,
        description=category.description,
        image_url=category.image_url,
        created_at=category.created_at,
        product_count=count
    )

@router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    cat_in: CategoryCreate,
    admin = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    slug = cat_in.slug or generate_slug(cat_in.name)
    existing = db.query(Category).filter((Category.name == cat_in.name) | (Category.slug == slug)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category with this name or slug already exists")
    
    cat = Category(
        name=cat_in.name,
        slug=slug,
        description=cat_in.description,
        image_url=cat_in.image_url
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return CategoryResponse(
        id=cat.id,
        name=cat.name,
        slug=cat.slug,
        description=cat.description,
        image_url=cat.image_url,
        created_at=cat.created_at,
        product_count=0
    )

@router.put("/{id}", response_model=CategoryResponse)
def update_category(
    id: int,
    cat_in: CategoryUpdate,
    admin = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    cat = db.query(Category).filter(Category.id == id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    
    if cat_in.name is not None:
        cat.name = cat_in.name
    if cat_in.slug is not None:
        cat.slug = cat_in.slug
    elif cat_in.name is not None:
        cat.slug = generate_slug(cat_in.name)
    if cat_in.description is not None:
        cat.description = cat_in.description
    if cat_in.image_url is not None:
        cat.image_url = cat_in.image_url

    db.commit()
    db.refresh(cat)
    count = db.query(Product).filter(Product.category_id == cat.id).count()
    return CategoryResponse(
        id=cat.id,
        name=cat.name,
        slug=cat.slug,
        description=cat.description,
        image_url=cat.image_url,
        created_at=cat.created_at,
        product_count=count
    )

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    id: int,
    admin = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    cat = db.query(Category).filter(Category.id == id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(cat)
    db.commit()
    return None

