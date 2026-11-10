import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal, PackageX, Sparkles } from 'lucide-react';
import { categoryAPI, productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';

const CategoryDetail = () => {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest');
  const [maxPrice, setMaxPrice] = useState(1000);

  useEffect(() => {
    const fetchCategoryAndProducts = async () => {
      try {
        setLoading(true);
        // Fetch Category Info
        const catRes = await categoryAPI.getBySlug(slug);
        setCategory(catRes.data);

        // Fetch Products in this category
        const prodsRes = await productAPI.getAll({
          category: slug,
          sort_by: sortBy,
          max_price: maxPrice,
        });
        setProducts(prodsRes.data);
      } catch (err) {
        console.error("Failed to load category products", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryAndProducts();
  }, [slug, sortBy, maxPrice]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb / Back button */}
      <div className="mb-6">
        <Link
          to="/categories"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all categories
        </Link>
      </div>

      {/* Category Hero Banner */}
      {category && (
        <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white mb-10 shadow-xl">
          <div className="absolute inset-0">
            <img
              src={category.image_url}
              alt={category.name}
              className="w-full h-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent"></div>
          </div>
          <div className="relative z-10 p-8 sm:p-12 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-3">
              Department
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{category.name}</h1>
            <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
              {category.description || "Discover premium products in this collection."}
            </p>
            <div className="mt-4 flex items-center gap-4 text-xs font-semibold text-slate-400">
              <span>{products.length} products available</span>
            </div>
          </div>
        </div>
      )}

      {/* Filters & Sorting Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
          <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
          <span>Filter & Sort Products:</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          {/* Max Price Slider */}
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span>Max Price:</span>
            <input
              type="range"
              min="20"
              max="1000"
              step="20"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-24 sm:w-32 accent-indigo-600 cursor-pointer"
            />
            <span className="font-bold text-slate-900">${maxPrice}</span>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-slate-200"></div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 max-w-lg mx-auto">
          <PackageX className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-800">No products found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
            Try adjusting your price filter or browse another collection.
          </p>
          <button
            onClick={() => setMaxPrice(1000)}
            className="mt-4 px-4 py-2 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold hover:bg-indigo-100 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryDetail;

