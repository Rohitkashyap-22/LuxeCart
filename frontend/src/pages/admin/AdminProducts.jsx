import "./AdminProducts.css";
import api from "../../services/api";
import { useState, useEffect } from "react";

const AdminProducts = () => {
  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("allCategory");
  const [stock, setStock] = useState("allStock");
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [editID, setEditID] = useState(null);
  const [itemDetails, setItemDetails] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    imageUrl: "",
    category: "",
  });

  // GET PRODUCTS
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");
        const products = response.data.data;
        const formattedProducts = products.map((product) => ({
          ...product,
          category: product.category.name,
        }));

        setProductList(formattedProducts);
      } catch (error) {
        console.log(error);
        setError("Failed to fetch products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleForm = (e) => {
    setItemDetails((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const handleCategory = (e) => {
    setCategory(e.target.value);
  };

  const handleStock = (e) => {
    setStock(e.target.value);
  };

  const filteredProducts = productList.filter((item) => {
    const matchSearch = item.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchCategory =
      category === "allCategory" || item.category === category;

    const matchStock =
      (stock === "available" && item.stock > 0) ||
      (stock === "unavailable" && item.stock === 0) ||
      stock === "allStock";

    return matchSearch && matchCategory && matchStock;
  });

  const clearForm = () => {
    setItemDetails({
      name: "",
      description: "",
      price: "",
      stock: "",
      imageUrl: "",
      category: "",
    });

    setFormError("");
    setShowForm(false);
    setEditID(null);
  };

  const addProduct = () => {
    clearForm();
    setDeleteError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const productData = {
      name: itemDetails.name,
      description: itemDetails.description,
      price: Number(itemDetails.price),
      stock: Number(itemDetails.stock),
      imageUrl: itemDetails.imageUrl,
      category: itemDetails.category,
    };

    // CREATE PRODUCT
    if (editID === null) {
      try {
        const response = await api.post("/products", productData);
        const responseData = response.data.data;
        const createdProduct = {
          ...responseData,
          category: responseData.category.name,
        };
        setProductList((prev) => [...prev, createdProduct]);
        clearForm();
      } catch (error) {
        console.log("Backend Error:", error.response?.data);
        setFormError(
          error.response?.data?.message || "Failed to create product",
        );
      }

      return;
    }

    // UPDATE PRODUCT
    try {
      const response = await api.put(`/products/${editID}`, productData);
      const responseData = response.data.data;
      const updatedProduct = {
        ...responseData,
        category: responseData.category.name,
      };

      // find the matching id and update new product in it
      setProductList((prev) =>
        prev.map((item) => (item.id === editID ? updatedProduct : item)),
      );

      clearForm();
    } catch (error) {
      console.log("Backend Error:", error.response?.data);
      setFormError(error.response?.data?.message || "Failed to update product");
    }
  };

  const editProduct = (product) => {
    setShowForm(true);
    setEditID(product.id);
    setFormError("");

    setItemDetails({
      name: product.name,
      description: product.description || "",
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl,
      category: product.category,
    });
  };

  // DELETE PRODUCT
  const deleteProduct = async (deleteID) => {
    setDeleteError("");
    const confirmDelete = window.confirm("Are you sure you want to delete this product?")
    if (!confirmDelete) { return }

    try {
      await api.delete(`/products/${deleteID}`);

      // 2. Close form if the deleted product is being edited
      if (editID === deleteID) {
        clearForm();
      }

      // 3. Remove product from frontend list
      setProductList((prev) => prev.filter((item) => item.id !== deleteID));
    } 
    catch (error) {
      console.log("Backend Error:", error.response?.data);
      setDeleteError(error.response?.data?.message || "Failed to delete product");
    }
  };

  const inStock = productList.filter((item) => item.stock > 0).length;
  const outOfStock = productList.filter((item) => item.stock === 0).length;

  return (
    <div className="products-page">
      <div className="products-header">
        <div>
          <h2>Products</h2>
          <p>Manage your store products</p>
        </div>

        <button onClick={addProduct}>+ Add Product</button>
      </div>

      {/* ADD PRODUCT FORM */}
      {showForm && (
        <form onSubmit={handleSubmit}>
          <h3 className="form-heading">
            {editID !== null ? "Update Product Details" : "Add Product Details"}
          </h3>

          {formError && <p>{formError}</p>}

          <input
            type="text"
            name="name"
            id="name"
            placeholder="Product Name"
            value={itemDetails.name}
            onChange={handleForm}
            required
          />

          <textarea
            name="description"
            id="description"
            placeholder="Product Description"
            value={itemDetails.description}
            onChange={handleForm}
            required
          />

          <input
            type="number"
            name="price"
            id="price"
            placeholder="Price"
            value={itemDetails.price}
            onChange={handleForm}
            min="0"
            required
          />

          <input
            type="number"
            name="stock"
            id="stock"
            placeholder="Stock Quantity"
            value={itemDetails.stock}
            onChange={handleForm}
            min="0"
            required
          />

          <input
            type="url"
            name="imageUrl"
            id="imageUrl"
            placeholder="Product Image URL"
            value={itemDetails.imageUrl}
            onChange={handleForm}
            required
          />

          <select
            name="category"
            id="category"
            value={itemDetails.category}
            onChange={handleForm}
            required
          >
            <option value="" disabled>
              Select Category
            </option>
            <option value="Accessories">Accessories</option>
            <option value="Clothing">Clothing</option>
            <option value="Footwear">Footwear</option>
          </select>

          <div className="form-actions">
            <button type="button" onClick={clearForm}>
              Cancel
            </button>

            <button type="submit">
              {editID !== null ? "Update Product" : "Add Product"}
            </button>
          </div>
        </form>
      )}

      <div className="product-stats">
        <div className="stat-card">
          <p>Total Products</p>
          <h3>{productList.length}</h3>
        </div>

        <div className="stat-card">
          <p>In Stock</p>
          <h3>{inStock}</h3>
        </div>

        <div className="stat-card">
          <p>Out of Stock</p>
          <h3>{outOfStock}</h3>
        </div>
      </div>

      <div className="product-filters">
        <input
          type="text"
          name="product-search"
          id="product-search"
          placeholder="Search Products..."
          value={search}
          onChange={handleSearch}
        />

        <div className="filters">
          <select
            name="category"
            id="category-filter"
            value={category}
            onChange={handleCategory}
          >
            <option value="allCategory">All Categories</option>
            <option value="Accessories">Accessories</option>
            <option value="Clothing">Clothing</option>
            <option value="Footwear">Footwear</option>
          </select>

          <select
            name="stock"
            id="stock-filter"
            value={stock}
            onChange={handleStock}
          >
            <option value="allStock">All Stock</option>
            <option value="available">In Stock</option>
            <option value="unavailable">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* LOADING STATE */}
      {loading && <p>Loading products...</p>}

      {/* ERROR STATE */}
      {!loading && error && <p>{error}</p>}

      {/* DELETE STATE */}
      {deleteError && <p>{deleteError}</p>}

      {/* PRODUCTS TABLE */}
      {!loading && !error && (
        <div className="table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((elem) => (
                  <tr key={elem.id}>
                    <td>
                      <div className="product-info">
                        <img src={elem.imageUrl} alt={elem.name} />
                        <span>{elem.name}</span>
                      </div>
                    </td>

                    <td>{elem.category}</td>
                    <td>${elem.price}</td>
                    <td>{elem.stock}</td>
                    <td>{elem.stock > 0 ? "In Stock" : "Out of Stock"}</td>

                    <td className="actions">
                      <button onClick={() => editProduct(elem)}>Edit</button>

                      <button onClick={() => deleteProduct(elem.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">No products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
