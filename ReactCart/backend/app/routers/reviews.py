from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.review import Review
from app.models.product import Product
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewResponse, ReviewUser

router = APIRouter(prefix="/reviews", tags=["Reviews"])

def update_product_rating(product_id: int, db: Session):
    stats = db.query(
        func.avg(Review.rating).label("avg_rating"),
        func.count(Review.id).label("total_reviews")
    ).filter(Review.product_id == product_id).first()

    avg_rating = round(float(stats.avg_rating or 0.0), 1)
    total_reviews = int(stats.total_reviews or 0)

    product = db.query(Product).filter(Product.id == product_id).first()
    if product:
        product.rating = avg_rating
        product.num_reviews = total_reviews
        db.commit()

@router.get("/product/{product_id}", response_model=List[ReviewResponse])
def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    reviews = db.query(Review).filter(Review.product_id == product_id).order_by(Review.created_at.desc()).all()
    results = []
    for r in reviews:
        results.append(ReviewResponse(
            id=r.id,
            user_id=r.user_id,
            product_id=r.product_id,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at,
            user=ReviewUser(id=r.user.id, name=r.user.name, avatar=r.user.avatar) if r.user else None
        ))
    return results

@router.get("/my-reviews", response_model=List[ReviewResponse])
def get_my_reviews(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    reviews = db.query(Review).filter(Review.user_id == current_user.id).order_by(Review.created_at.desc()).all()
    results = []
    for r in reviews:
        results.append(ReviewResponse(
            id=r.id,
            user_id=r.user_id,
            product_id=r.product_id,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at,
            user=ReviewUser(id=current_user.id, name=current_user.name, avatar=current_user.avatar)
        ))
    return results

@router.post("", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_or_update_review(
    review_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == review_in.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    existing_review = db.query(Review).filter(
        Review.user_id == current_user.id,
        Review.product_id == review_in.product_id
    ).first()

    if existing_review:
        existing_review.rating = review_in.rating
        existing_review.comment = review_in.comment
        db.commit()
        db.refresh(existing_review)
        review = existing_review
    else:
        review = Review(
            user_id=current_user.id,
            product_id=review_in.product_id,
            rating=review_in.rating,
            comment=review_in.comment
        )
        db.add(review)
        db.commit()
        db.refresh(review)

    update_product_rating(review.product_id, db)

    return ReviewResponse(
        id=review.id,
        user_id=review.user_id,
        product_id=review.product_id,
        rating=review.rating,
        comment=review.comment,
        created_at=review.created_at,
        user=ReviewUser(id=current_user.id, name=current_user.name, avatar=current_user.avatar)
    )

@router.delete("/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_review(
    review_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    if review.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized to delete this review")

    product_id = review.product_id
    db.delete(review)
    db.commit()
    update_product_rating(product_id, db)
    return None

