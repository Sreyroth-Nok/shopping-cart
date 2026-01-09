import React, { useState, useEffect } from "react";
import axiosClient from "../axios-client";
import { useCart } from "../contexts/CartContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFilter,
  faSort,
  faSearch,
  faShoppingCart,
  faStar,
  faChevronLeft,
  faChevronRight,
  faEye,
  faHeart,
  faTimes,
  faUser,
  faLock,
} from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";

function Shop() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["all"]); // Initialize with 'all'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });
  const { addToCart } = useCart();
  const [favorites, setFavorites] = useState(new Set());
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const baseImageUrl = "http://localhost:8000/storage/";
  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get(
          `/products?page=${pagination.current_page}`
        );
        if (response.data && response.data.data) {
          setProducts(response.data.data);
          setPagination({
            current_page: response.data.meta.current_page,
            last_page: response.data.meta.last_page,
            per_page: response.data.meta.per_page,
            total: response.data.meta.total,
          });
        }
        setError(null);
      } catch (err) {
        setError("Failed to fetch products. Please try again later.");
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await axiosClient.get("/categories");
        if (response.data) {
          // Ensure we're working with an array and add 'all' category
          const categoryNames = Array.isArray(response.data)
            ? response.data.map((cat) => cat.name)
            : Array.isArray(response.data.data)
            ? response.data.data.map((cat) => cat.name)
            : [];
          setCategories(["all", ...categoryNames]);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
        // Keep the default 'all' category
      }
    };

    fetchProducts();
    fetchCategories();
  }, [pagination.current_page]);

  // Handle add to cart
  const handleAddToCart = async (product) => {
    try {
      const result = await addToCart(product.id, 1);
      if (!result.success && result.error) {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      if (error.isAuthError || error?.response?.status === 401) {
        setShowAuthModal(true);
      }
    }
  };

  // Filter and sort products
  const filteredAndSortedProducts = () => {
    let filtered = [...products];

    // Apply category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (product) => product.category.name === selectedCategory
      );
    }

    // Apply price range filter
    filtered = filtered.filter(
      (product) =>
        product.price >= priceRange.min && product.price <= priceRange.max
    );

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sorting
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        filtered.sort((a, b) => b.price - a.price);
        break;
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        // Keep original order
        break;
    }

    return filtered;
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.last_page) {
      setPagination((prev) => ({ ...prev, current_page: newPage }));
    }
  };

  const toggleFavorite = (productId) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(productId)) {
        newFavorites.delete(productId);
      } else {
        newFavorites.add(productId);
      }
      return newFavorites;
    });
  };

  const openProductModal = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-red-500 text-center">
          <h2 className="text-2xl font-bold mb-2">Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Shop Header */}
      <div className="max-w-7xl mx-auto mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Shop</h1>
        <p className="text-gray-600">Discover our amazing products</p>
      </div>

      {/* Filters and Search */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3 top-3 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <FontAwesomeIcon
                icon={faFilter}
                className="absolute left-3 top-3 text-gray-400"
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="relative">
              <FontAwesomeIcon
                icon={faSort}
                className="absolute left-3 top-3 text-gray-400"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
              >
                <option value="default">Sort by</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) =>
                    setPriceRange((prev) => ({
                      ...prev,
                      min: Number(e.target.value),
                    }))
                  }
                  className="w-1/2 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) =>
                    setPriceRange((prev) => ({
                      ...prev,
                      max: Number(e.target.value),
                    }))
                  }
                  className="w-1/2 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSortedProducts().map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group relative"
            >
              {/* Quick view and favorite icons */}
              <div className="absolute top-4 right-4 space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                <button
                  onClick={() => openProductModal(product)}
                  className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-blue-50 transition-colors duration-200"
                  title="Quick view"
                >
                  <FontAwesomeIcon
                    icon={faEye}
                    className="text-gray-600 hover:text-blue-600"
                  />
                </button>
                <button
                  onClick={() => toggleFavorite(product.id)}
                  className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-red-50 transition-colors duration-200"
                  title="Add to favorites"
                >
                  <FontAwesomeIcon
                    icon={faHeart}
                    className={`${
                      favorites.has(product.id)
                        ? "text-red-500"
                        : "text-gray-600 hover:text-red-500"
                    }`}
                  />
                </button>
              </div>

              {/* Product image with overlay */}
              <div className="relative pb-[100%] group">
                <img
                  src={
                    product.image
                      ? `${baseImageUrl}${product.image}`
                      : "https://placehold.co/300x300"
                  }
                  alt={product.name}
                  className="absolute inset-0 w-full h-full object-contain p-4"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
              </div>

              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {product.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {product.description}
                </p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-blue-600">
                    ${parseFloat(product.price).toFixed(2)}
                  </span>
                  <div className="text-sm text-gray-600">
                    Stock: {product.quantity}
                  </div>
                </div>
                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={product.quantity < 1}
                  className={`w-full px-4 py-2 rounded-lg flex items-center justify-center transition-colors duration-200
                    ${
                      product.quantity < 1
                        ? "bg-gray-300 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
                >
                  <FontAwesomeIcon icon={faShoppingCart} className="mr-2" />
                  {product.quantity < 1 ? "Out of Stock" : "Add to Cart"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {pagination.last_page > 1 && (
          <div className="flex justify-center items-center space-x-4 mt-8">
            <button
              onClick={() => handlePageChange(pagination.current_page - 1)}
              disabled={pagination.current_page === 1}
              className={`p-2 rounded-lg ${
                pagination.current_page === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-blue-100 text-blue-600 hover:bg-blue-200"
              }`}
            >
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>
            <span className="text-gray-600">
              Page {pagination.current_page} of {pagination.last_page}
            </span>
            <button
              onClick={() => handlePageChange(pagination.current_page + 1)}
              disabled={pagination.current_page === pagination.last_page}
              className={`p-2 rounded-lg ${
                pagination.current_page === pagination.last_page
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-blue-100 text-blue-600 hover:bg-blue-200"
              }`}
            >
              <FontAwesomeIcon icon={faChevronRight} />
            </button>
          </div>
        )}

        {/* No Results Message */}
        {filteredAndSortedProducts().length === 0 && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              No products found
            </h2>
            <p className="text-gray-600">
              Try adjusting your filters or search query
            </p>
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {showModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold">{selectedProduct.name}</h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <FontAwesomeIcon icon={faTimes} className="h-6 w-6" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <img
                src={`/storage/${selectedProduct.image}`}
                alt={selectedProduct.name}
                className="w-full h-64 object-contain"
              />
              <div>
                <p className="text-gray-600 mb-4">
                  {selectedProduct.description}
                </p>
                <p className="text-2xl font-bold mb-4">
                  ${parseFloat(selectedProduct.price).toFixed(2)}
                </p>
                <div className="text-sm text-gray-600 mb-4">
                  Stock: {selectedProduct.quantity}
                </div>
                <button
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    closeModal();
                  }}
                  disabled={selectedProduct.quantity < 1}
                  className={`w-full px-4 py-2 rounded-lg flex items-center justify-center ${
                    selectedProduct.quantity < 1
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-blue-500 text-white hover:bg-blue-600"
                  }`}
                >
                  <FontAwesomeIcon icon={faShoppingCart} className="mr-2" />
                  {selectedProduct.quantity < 1
                    ? "Out of Stock"
                    : "Add to Cart"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold">Sign in Required</h2>
              <button
                onClick={() => setShowAuthModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FontAwesomeIcon icon={faTimes} className="h-6 w-6" />
              </button>
            </div>

            <p className="text-gray-600 mb-6">
              Please sign in or create an account to add items to your cart.
            </p>

            <div className="space-y-4">
              <Link
                to="/login"
                className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center justify-center"
                onClick={() => setShowAuthModal(false)}
              >
                <FontAwesomeIcon icon={faUser} className="mr-2" />
                Sign In
              </Link>

              <Link
                to="/signup"
                className="w-full bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 flex items-center justify-center"
                onClick={() => setShowAuthModal(false)}
              >
                <FontAwesomeIcon icon={faLock} className="mr-2" />
                Create Account
              </Link>

              <button
                onClick={() => setShowAuthModal(false)}
                className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Shop;
