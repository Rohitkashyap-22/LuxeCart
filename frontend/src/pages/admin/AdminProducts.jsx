import "./AdminProducts.css";
import { products } from "../../data/product";
import { useState } from "react";

const AdminProducts = () => {
  const [productList, setProductList] = useState(products);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("allCategory");
  const [stock, setStock] = useState("allStock");

  const handleSearch = (e) => {
    setSearch(e.target.value)
  }
  const handleCategory = (e) => {
    setCategory(e.target.value)
  }
  const handleStock = (e) => {
    setStock(e.target.value)    
  }
  
  const filteredProducts = productList.filter((item)=>{

    const matchSearch = item.name.toLowerCase().includes(search.trim().toLowerCase());
    const matchCategory = (category === "allCategory" || item.category === category);
    const matchStock = (
      stock === "available" && item.stock > 0 || 
      stock === "unavailable" && item.stock === 0 || 
      stock==="allStock" 
    );

    return matchSearch && matchCategory && matchStock;
  });



  return (
    <div className="products-page">
      <div className="products-header">
        <div>
          <h2>Products</h2>
          <p>Manage your store products</p>
        </div>

        <button> + Add Product </button>
      </div>

      {/* ADD PRODUCT FORM */}

      <div className="product-stats">
        <div className="stat-card">
          <p>Total Products</p>
          <h3>{productList.length}</h3>
        </div>

        <div className="stat-card">
          <p>In Stock</p>
          <h3>{90}</h3>
        </div>

        <div className="stat-card">
          <p>Out of Stock</p>
          <h3>{10}</h3>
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
          <select name="category" id="category" value={category} onChange={handleCategory}>
            <option value="allCategory">All Categories</option>
            <option value="Accessories">Accessories</option>
            <option value="Clothing">Clothing</option>
            <option value="Footwear">Footwear</option>
          </select>

          <select name="stock" id="stock" value={stock} onChange={handleStock}>
            <option value="allStock">All Stock</option>
            <option value="available">In Stock</option>
            <option value="unavailable">Out of Stock</option>
          </select>
        </div>
      </div>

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
            {filteredProducts.map((elem) => (
              <tr key={elem.id}>
                <td>
                  <div className="product-info">
                    <img src={elem.image} alt={elem.name} />
                    <span>{elem.name}</span>
                  </div>
                </td>

                <td>{elem.category}</td>
                <td>${elem.price}</td>
                <td>{elem.stock}</td>
                <td>{elem.stock > 0 ? "In Stock" : "Out of Stock"}</td>

                <td className="actions">
                  <button onClick={(e) => editProduct(e)}> Edit </button>
                  <button onClick={() => deleteProduct(elem.id)}>
                    {" "}
                    Delete{" "}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminProducts;
