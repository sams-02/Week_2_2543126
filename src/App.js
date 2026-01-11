import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const App = () => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    quantity: "",
    price: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const API_URL = "https://jsonplaceholder.typicode.com/posts";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}?_limit=5`);
      const formattedData = res.data.map((item, index) => ({
        id: index + 1, // Proper initial ordering
        name: item.title.substring(0, 15),
        quantity: 10,
        price: 150.0,
      }));
      setProducts(formattedData);
    } catch (err) {
      console.error("Fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInput = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      // UPDATE
      try {
        await axios.put(`${API_URL}/${editingId}`, formData);
        setProducts(
          products.map((p) =>
            p.id === editingId ? { ...formData, id: editingId } : p
          )
        );
        setEditingId(null);
      } catch (err) {
        alert("Update failed - JSONPlaceholder limitation");
      }
    } else {
      // CREATE with Proper ID Order
      try {
        await axios.post(API_URL, formData);
        // Calculate the next ID based on the current highest ID in the list
        const maxId =
          products.length > 0 ? Math.max(...products.map((p) => p.id)) : 0;
        const newProduct = {
          ...formData,
          id: maxId + 1, // Sets ID to the next logical number
        };
        setProducts([...products, newProduct]);
      } catch (err) {
        alert("Create failed");
      }
    }
    setFormData({ name: "", quantity: "", price: "" });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setProducts(products.filter((p) => p.id !== id));
    } catch (err) {
      alert("Delete failed");
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Inventory Management</h1>
        <p>Real-time Product CRUD with Axios</p>
      </header>

      <div className="form-wrapper">
        <form className="product-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              name="name"
              placeholder="Product Name"
              value={formData.name}
              onChange={handleInput}
              required
            />
            <input
              name="quantity"
              type="number"
              placeholder="Qty"
              value={formData.quantity}
              onChange={handleInput}
              required
            />
            <input
              name="price"
              type="number"
              placeholder="Price"
              value={formData.price}
              onChange={handleInput}
              required
            />
          </div>
          <button
            type="submit"
            className={editingId ? "btn-update" : "btn-add"}
          >
            {editingId ? "Update Product" : "Add Product"}
          </button>
        </form>
      </div>

      <div className="table-container">
        {loading ? (
          <div className="loader">Loading Products...</div>
        ) : (
          <table className="styled-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Quantity</th>
                <th>Price</th>
                <th style={{ textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <span className="id-badge">{p.id}</span>
                  </td>
                  <td className="product-name">{p.name}</td>
                  <td>{p.quantity}</td>
                  <td className="price-tag">${p.price}</td>
                  <td className="actions">
                    <button
                      className="edit-btn"
                      onClick={() => {
                        setEditingId(p.id);
                        setFormData(p);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(p.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default App;
