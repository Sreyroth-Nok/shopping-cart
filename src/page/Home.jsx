import { useState, useEffect } from "react";
import axiosClient from "../axios-client";
import { useCart } from "../contexts/CartContext";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShoppingCart,
  faTimes,
  faEye,
  faHeart,
  faUser,
  faLock,
} from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [favorites, setFavorites] = useState(new Set());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { addToCart, totals } = useCart();

  const baseImageUrl = "http://localhost:8000/storage/";

  const carouselSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
  };

  const carouselItems = [
    {
      image:
        "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&h=400&q=80",
      title: "Latest Electronics",
      description: "Discover cutting-edge technology",
    },
    {
      image:
        "https://images.unsplash.com/photo-1498049794561-7780e7231661?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&h=400&q=80",
      title: "Special Offers",
      description: "Up to 50% off on selected items",
    },
    {
      image:
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&h=400&q=80",
      title: "New Arrivals",
      description: "Check out our latest products",
    },
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axiosClient.get("/products");
      if (response.data && response.data.data) {
        // Take only the first 8 products for the homepage
        const allProducts = response.data.data;
        setProducts(allProducts.slice(0, 8));
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching products:", error);
      setLoading(false);
    }
  };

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

  const openProductModal = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Cart Icon */}
      <Link
        to="/cart"
        className="fixed top-4 right-4 z-50 bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-shadow"
      >
        <div className="relative">
          <FontAwesomeIcon
            icon={faShoppingCart}
            className="text-gray-600 text-xl"
          />
          {totals.total_quantity > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {totals.total_quantity}
            </span>
          )}
        </div>
      </Link>

      {/* Carousel Section */}
      <div className="mb-8">
        <Slider {...carouselSettings}>
          {carouselItems.map((item, index) => (
            <div key={index} className="relative">
              <div className="h-[400px] relative">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                  <div className="text-center text-white">
                    <h2 className="text-4xl font-bold mb-2">{item.title}</h2>
                    <p className="text-xl">{item.description}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>

      {/* Featured Products Section */}
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">
          Featured Products
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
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
              <div className="relative p-4 group">
                <img
                  src={
                    product.image
                      ? `${baseImageUrl}${product.image}`
                      : "https://placehold.co/300x300"
                  }
                  alt={product.name}
                  className="w-full h-48 object-contain mb-4"
                />

                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300"></div>
              </div>

              <div className="p-4">
                <h2 className="text-lg font-semibold mb-2 truncate">
                  {product.name}
                </h2>
                <p className="text-gray-600 mb-2 truncate">
                  {product.description}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold">
                    ${parseFloat(product.price).toFixed(2)}
                  </span>
                  <div className="space-x-2">
                    <button
                      onClick={() => openProductModal(product)}
                      className="bg-gray-200 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-300"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.quantity < 1}
                      className={`px-3 py-1 rounded-lg flex items-center ${
                        product.quantity < 1
                          ? "bg-gray-300 cursor-not-allowed"
                          : "bg-blue-500 text-white hover:bg-blue-600"
                      }`}
                    >
                      <FontAwesomeIcon icon={faShoppingCart} className="mr-2" />
                      {product.quantity < 1 ? "Out of Stock" : "Add to Cart"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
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
                src={`${baseImageUrl}${selectedProduct.image}`}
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
};

export default Home;
