import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../../axios-client";
import { useStateContext } from "../../contexts/ContextProvider";
import config from "../../config";

function Product(props) {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { setNotification } = useStateContext();

  //   category
  const [categories, setCategories] = useState([]);

  //   Modal for product
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  // Track original product data for edit mode
  const [originalProduct, setOriginalProduct] = useState(null);

  const baseImageUrl = config.STORAGE_URL;
useEffect(() => {
  Promise.all([getProducts(), getCategories()]).catch((error) => {
    console.error("Error loading initial data:", error);
    setError(error.response?.data?.message || "Error loading initial data");
  });
}, []);

const getCategories = async () => {
  try {
    const { data } = await axiosClient.get("/categories");
    setCategories(data.data || []);
  } catch (error) {
    const errorMsg = error.response?.data?.message || "Failed to load categories";
    setNotification(errorMsg);
    console.error("Error loading categories:", error);
    if (error.response?.status === 401 || error.response?.status === 403) {
      setError("You don't have permission to access this data");
    }
  }
};

const getProducts = async (url = "/products") => {
  try {
    setLoading(true);
    setError(null);
    const response = await axiosClient.get(url);
    
    if (!response.data || !response.data.data) {
      throw new Error("Invalid response format from API");
    }
    
    setProducts(response.data.data);
    setMeta(response.data.meta || {});
  } catch (error) {
    const errorMsg = error.response?.data?.message || 
                    error.message || 
                    "Failed to load products";
    console.error("Error:", error);
    setError(errorMsg);
    setNotification(errorMsg);
    
    if (error.response?.status === 401 || error.response?.status === 403) {
      setError("You don't have permission to access products");
    }
  } finally {
    setLoading(false);
  }
};

const initializeNewProduct = () => {
  setEditProduct({
    name: "",
    price: "",
    qty: 0,
    image: null,
    id: null,
    category_id: "",
    description: "",
    status: false
  });
  setShowModal(true);
};

const handleSaveProduct = async () => {
  try {
    setError(null);
    
    if (!editProduct.id) {
      // For new products, validate all required fields
      const requiredFields = {
        'Product name': editProduct.name?.trim(),
        'Category': editProduct.category_id,
        'Price': editProduct.price && Number(editProduct.price) > 0,
        'Quantity': editProduct.qty !== undefined && editProduct.qty !== null,
        'Description': editProduct.description?.trim()
      };

      const missingFields = Object.entries(requiredFields)
        .filter(([_, value]) => !value)
        .map(([field]) => field);

      if (missingFields.length > 0) {
        setError(`Required fields missing: ${missingFields.join(', ')}`);
        return;
      }
    }

    // Validate image if one is selected
    if (editProduct.image instanceof File) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(editProduct.image.type)) {
        setError("Please select a valid image file (JPEG, PNG, GIF, or WEBP)");
        return;
      }
      if (editProduct.image.size > 2 * 1024 * 1024) {
        setError("Image file size should be less than 2MB");
        return;
      }
    }

    const formData = new FormData();

    if (editProduct.id) {
      // For edit mode, only append fields that have values
      if (editProduct.name !== undefined) {
        formData.append("product_name", editProduct.name.trim());
      }
      if (editProduct.price !== undefined) {
        formData.append("product_price", Number(editProduct.price).toString());
      }
      if (editProduct.qty !== undefined) {
        formData.append("product_qty", Number(editProduct.qty).toString());
      }
      if (editProduct.category_id) {
        formData.append("category_id", editProduct.category_id.toString());
      }
      if (editProduct.description !== undefined) {
        formData.append("product_description", editProduct.description.trim());
      }
      // Send status as 'status' field instead of 'product_status'
      formData.append("status", editProduct.status ? "1" : "0");
      if (editProduct.image instanceof File) {
        formData.append("product_image", editProduct.image);
      }
    } else {
      // For new products, send all fields
      formData.append("product_name", editProduct.name.trim());
      formData.append("product_price", Number(editProduct.price).toString());
      formData.append("product_qty", Number(editProduct.qty || 0).toString());
      formData.append("category_id", editProduct.category_id.toString());
      formData.append("product_description", editProduct.description.trim());
      formData.append("status", editProduct.status ? "1" : "0");
      if (editProduct.image instanceof File) {
        formData.append("product_image", editProduct.image);
      }
    }

    // For debugging - log what's being sent
    console.log('Form data being sent:');
    for (let [key, value] of formData.entries()) {
      console.log(key, ':', value);
    }

    let response;
    if (editProduct.id) {
      // Use PATCH for partial updates
      response = await axiosClient.patch(`/products/${editProduct.id}`, formData);
    } else {
      response = await axiosClient.post("/products", formData);
    }

    setNotification(response.data?.message || 'Operation successful');
    setShowModal(false);
    getProducts();
  } catch (error) {
    console.error('Full error:', error);
    
    if (error.validationErrors) {
      const errorMessages = Object.values(error.validationErrors).flat();
      setError(errorMessages.join(', '));
    } else if (error.isNetworkError) {
      setError('Network error occurred. Please check your connection and try again.');
    } else if (error.isAuthError) {
      setError('Please login to continue');
    } else {
      setError(error.message || 'Failed to save product. Please try again.');
    }
  }
};

const confirmDeleteProduct = async () => {
  try {
    if (!productToDelete?.id) {
      setError("Invalid product selected for deletion");
      return;
    }

    // First check if product exists
    try {
      await axiosClient.get(`/products/${productToDelete.id}`);
    } catch (error) {
      if (error.response?.status === 404) {
        setError("Product no longer exists");
        setShowDeleteModal(false);
        getProducts(); // Refresh the list
        return;
      }
    }

    const response = await axiosClient.delete(`/products/${productToDelete.id}`);
    setNotification(response.data?.message || "Product deleted successfully");
    setShowDeleteModal(false);
    getProducts();
  } catch (error) {
    console.error('Delete error:', error);
    if (error.response?.status === 404) {
      setError("Product no longer exists");
      setShowDeleteModal(false);
      getProducts(); // Refresh the list
    } else if (error.response?.status === 403) {
      setError('You need admin privileges for this action');
    } else {
      setError(error.response?.data?.message || "Delete failed. Please try again.");
    }
  }
};

  const handlePageClick = (page) => {
    getProducts(`/users?page=${page}`);
  };

  // Update the editProduct state handler in the modal
  const handleInputChange = (field, value) => {
    setEditProduct(prev => ({
      ...prev,
      [field]: field === 'status' ? Boolean(value) : value
    }));
    setError(null);
  };

  // Update the button click handler
  const handleAddNewClick = () => {
    initializeNewProduct();
  };

  // Update the edit button click handler
  const handleEditClick = (product) => {
    setEditProduct({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: product.quantity,
      category_id: product.category_id?.toString(),
      description: product.description,
      // Ensure status is always a boolean
      status: product.status === "1" || product.status === 1 || product.status === true,
      image: null
    });
    setShowModal(true);
  };

  // Update the modal close handler
  const handleCloseModal = () => {
    setShowModal(false);
    setEditProduct(null);
    setOriginalProduct(null);
    setError(null);
  };

  return (
    <div className="p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Product</h1>
          <button
            onClick={handleAddNewClick}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            Add New
          </button>
        </div>

        {/* Table */}
        <div className="bg-white shadow rounded overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-100 text-gray-600 uppercase">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="text-center py-6">
                    Loading...
                  </td>
                </tr>
              ) : !products?.length ? (
                <tr>
                  <td colSpan="9" className="text-center py-6">
                    No products found
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="border-b">
                    <td className="px-4 py-3">{p.id}</td>
                    <td className="px-4 py-3">{p.name}</td>
                    <td className="px-4 py-3">{p.category?.name}</td>
                    <td className="px-4 py-3">{p.price}</td>
                    <td className="px-4 py-3">{p.quantity}</td>
                    <td className="px-4 py-3">{p.status}</td>
                    <td className="px-4 py-3">{p.description}</td>
                    <td className="px-4 py-3">
                      <img
                        src={
                          p.image
                            ? baseImageUrl + p.image
                            : "https://via.placeholder.com/150"
                        }
                        alt={p.name}
                        className="w-24 h-auto rounded"
                      />
                    </td>
                    <td className="px-4 py-3 space-x-2">
                      <button
                        onClick={() => handleEditClick(p)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setProductToDelete(p);
                          setShowDeleteModal(true);
                        }}
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Modal Add/Edit */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white w-full max-w-lg rounded shadow-lg">
              <div className="px-6 py-4 border-b flex justify-between items-center">
                <h2 className="text-lg font-semibold">
                  {editProduct.id ? "Edit Product" : "Add Product"}
                </h2>
                <button onClick={handleCloseModal}>✖</button>
              </div>
              <div className="p-6 space-y-4">
                <input
                  type="text"
                  placeholder={editProduct.id ? "Name" : "Name *"}
                  value={editProduct.name || ""}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full border border-gray-300 rounded px-4 py-2"
                />
                <select
                  value={editProduct.category_id || ""}
                  onChange={(e) => handleInputChange('category_id', e.target.value)}
                  className="w-full border border-gray-300 rounded px-4 py-2"
                >
                  <option value="">{editProduct.id ? "Select Category" : "Select Category *"}</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder={editProduct.id ? "Price" : "Price *"}
                  value={editProduct.price || ""}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  className="w-full border border-gray-300 rounded px-4 py-2"
                  min="0"
                  step="0.01"
                />
                <input
                  type="number"
                  placeholder={editProduct.id ? "Quantity" : "Quantity *"}
                  value={editProduct.qty || ""}
                  onChange={(e) => handleInputChange('qty', e.target.value)}
                  className="w-full border border-gray-300 rounded px-4 py-2"
                  min="0"
                />
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={editProduct.status || false}
                    onChange={(e) => handleInputChange('status', e.target.checked)}
                    className="rounded border-gray-300"
                    id="status-checkbox"
                  />
                  <label htmlFor="status-checkbox">Active</label>
                </div>
                <textarea
                  placeholder={editProduct.id ? "Description" : "Description *"}
                  value={editProduct.description || ""}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="w-full border border-gray-300 rounded px-4 py-2"
                  rows="4"
                />
                <div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        if (file.size > 2 * 1024 * 1024) {
                          setError("Image file size should be less than 2MB");
                          e.target.value = '';
                          return;
                        }
                        handleInputChange('image', file);
                      }
                    }}
                    className="w-full border border-gray-300 rounded px-4 py-2"
                  />
                  <small className="text-gray-500 block mt-1">
                    Accepted formats: JPEG, PNG, GIF, WEBP. Max size: 2MB
                  </small>
                </div>
                {error && (
                  <div className="text-red-600 text-sm mt-2">{error}</div>
                )}
              </div>
              <div className="px-6 py-4 border-t flex justify-end space-x-2">
                <button
                  onClick={handleCloseModal}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProduct}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Delete */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white w-full max-w-md rounded shadow-lg">
              <div className="px-6 py-4 border-b flex justify-between items-center">
                <h2 className="text-lg font-semibold">Confirm Delete</h2>
                <button onClick={() => setShowDeleteModal(false)}>✖</button>
              </div>
              <div className="p-6">
                Are you sure you want to delete{" "}
                <strong>{productToDelete?.name}</strong>?
              </div>
              <div className="px-6 py-4 border-t flex justify-end space-x-2">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteProduct}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Product;
