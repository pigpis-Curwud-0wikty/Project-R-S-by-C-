import React, { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { backendUrl } from "../../App";

const AddCategory = ({ token, fetchCategories, setActiveTab }) => {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [images, setImages] = useState([]);
  const [mainImage, setMainImage] = useState(null);

  const cleanText = (text) => text.replace(/\s+/g, " ").trim();

  const resetForm = () => {
    setName("");
    setDescription("");
    setDisplayOrder(1);
    setImages([]);
    setMainImage(null);
    fetchCategories();
    setActiveTab("list");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("You must log in first!");
      return;
    }

    const cleanedName = cleanText(name);
    const cleanedDescription = cleanText(description);
    const cleanedOrder = Math.max(1, Number(displayOrder));

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("Name", cleanedName);
      formData.append("Description", cleanedDescription);
      formData.append("DisplayOrder", cleanedOrder);

      if (mainImage) {
        formData.append("MainImage", mainImage);
      }

      if (images.length > 0) {
        for (let file of images) {
          formData.append("Images", file);
        }
      }

      const res = await axios.post(`${backendUrl}/api/categories`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success("Category added successfully!");

      resetForm();
    } catch (error) {
      console.error("❌ Error saving category:", error);
      const apiError =
        error.response?.data?.responseBody?.errors?.messages?.[0] ||
        error.response?.data?.responseBody?.message ||
        "Error saving category";
      toast.error(apiError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Add New Category</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="mb-3">
          <label className="block mb-1">Category Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border px-3 py-2 w-full"
            placeholder="Category Name"
            required
          />
        </div>

        <div className="mb-3">
          <label className="block mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border px-3 py-2 w-full"
            placeholder="Description"
            rows="3"
          />
        </div>

        <div className="mb-3">
          <label className="block mb-1">Display Order</label>
          <input
            type="number"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className="border px-3 py-2 w-full"
            min="1"
          />
        </div>

        <div className="mb-3">
          <label className="block mb-1">Main Image</label>
          <input
            type="file"
            onChange={(e) => setMainImage(e.target.files[0])}
            className="border px-3 py-2 w-full"
            accept="image/*"
          />
        </div>

        <div className="mb-3">
          <label className="block mb-1">Additional Images</label>
          <input
            type="file"
            multiple
            onChange={(e) => setImages(Array.from(e.target.files))}
            className="border px-3 py-2 w-full"
            accept="image/*"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`${loading ? "bg-gray-400" : "bg-blue-600"} text-white py-2 rounded`}
        >
          {loading ? "Adding..." : "Add Category"}
        </button>
      </form>
    </div>
  );
};

export default AddCategory;