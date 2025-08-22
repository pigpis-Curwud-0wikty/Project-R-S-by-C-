import React, { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { backendUrl } from "../../App";

const AddSubCategory = ({
  token,
  categories,
  fetchSubCategories,
  setActiveTab,
  parentCategoryId,
  setParentCategoryId,
  subCategoryName,
  setSubCategoryName,
  subCategoryDescription,
  setSubCategoryDescription,
  subCategoryDisplayOrder,
  setSubCategoryDisplayOrder,
  subCategoryImages,
  setSubCategoryImages,
  subCategoryMainImage,
  setSubCategoryMainImage,
  editSubCategoryMode,
  editSubCategoryId,
  setSubCategories,
}) => {
  const [loading, setLoading] = useState(false);

  // 🧹 Utility functions
  const cleanText = (text) => text.replace(/\s+/g, " ").trim();

  // 🧹 Reset form
  const resetSubCategoryForm = () => {
    setSubCategoryName("");
    setSubCategoryDescription("");
    setSubCategoryDisplayOrder(1);
    setSubCategoryImages([]);
    setSubCategoryMainImage(null);
    setParentCategoryId("");
    setActiveTab("sub-list");
  };

  // ➕ Add or Update sub-category
  const handleSubCategorySubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("You must log in first!");
      return;
    }

    if (!parentCategoryId || Number(parentCategoryId) === 0) {
      toast.error("Please select a valid parent category");
      return;
    }

    const cleanedName = cleanText(subCategoryName);
    const cleanedDescription = cleanText(subCategoryDescription);

    // ✅ Validation
    if (!cleanedName) {
      toast.error("Name is required.");
      return;
    }
    if (cleanedName.length < 5 || cleanedName.length > 20) {
      toast.error("Name must be between 5 and 20 characters.");
      return;
    }

    if (!cleanedDescription) {
      toast.error("Description is required.");
      return;
    }
    if (cleanedDescription.length < 10 || cleanedDescription.length > 50) {
      toast.error("Description must be between 10 and 50 characters.");
      return;
    }

    setLoading(true);

    try {
      // 1️⃣ Create SubCategory
      const createForm = new FormData();
      createForm.append("Name", cleanedName);
      createForm.append("Description", cleanedDescription);
      createForm.append("CategoryId", Number(parentCategoryId));

      const res = await axios.post(
        `${backendUrl}/api/subcategories`,
        createForm,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("📥 Create SubCategory Response:", res.data);

      // ⬇️ نحاول نجيب الـ ID من أكتر من مكان
      const newSubCategoryId =
        res.data?.data?.id || res.data?.id || res.data?.responseBody?.data?.id;

      const newSubCategory =
        res.data?.data || res.data?.responseBody?.data || res.data;

      if (!newSubCategoryId) {
        throw new Error("Failed to get new SubCategory ID from server");
      }

      toast.success("Sub-category created successfully!");

      // 2️⃣ Upload Main Image (if exists)
      if (subCategoryMainImage) {
        try {
          const formData = new FormData();
          formData.append("Image", subCategoryMainImage); // ✅ جرّب "MainImage"

          for (let [key, value] of formData.entries()) {
            console.log("📤 Main FormData =>", key, value);
          }

          const mainRes = await axios.post(
            `${backendUrl}/api/subcategories/${newSubCategoryId}/images/main`,
            formData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          console.log("✅ Main image uploaded:", mainRes.data);
        } catch (err) {
          console.error(
            "❌ Failed to upload main image:",
            err.response?.data || err.message
          );
          toast.error("Main image upload failed");
        }
      }

      // 3️⃣ Upload Additional Images (if exists)
      if (subCategoryImages.length > 0) {
        try {
          const formData = new FormData();
          subCategoryImages.forEach((file) => {
            formData.append("Images", file); // ✅ جرّب "Images"
          });

          for (let [key, value] of formData.entries()) {
            console.log("📤 Additional FormData =>", key, value);
          }

          const addRes = await axios.post(
            `${backendUrl}/api/subcategories/${newSubCategoryId}/images`,
            formData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          console.log("✅ Additional images uploaded:", addRes.data);
        } catch (err) {
          console.error(
            "❌ Failed to upload additional images:",
            err.response?.data || err.message
          );
          toast.error("Some additional images failed to upload");
        }
      }


      // 4️⃣ Refresh List
      if (typeof fetchSubCategories === "function") {
        await fetchSubCategories();
      } else if (typeof setSubCategories === "function") {
        setSubCategories((prev) => [...prev, newSubCategory]);
      }

      // 5️⃣ Reset Form
      resetSubCategoryForm();
    } catch (error) {
      console.error("❌ Error details:", error.response?.data || error.message);

      const apiError =
        error.response?.data?.responseBody?.errors?.messages?.[0] ||
        error.response?.data?.responseBody?.message ||
        "Error saving sub-category";
      toast.error(apiError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">
        {editSubCategoryMode ? "Edit Sub-Category" : "Add New Sub-Category"}
      </h2>
      <form onSubmit={handleSubCategorySubmit} className="flex flex-col gap-3">
        <div className="mb-3">
          <label className="block mb-1">Parent Category</label>
          <select
            value={parentCategoryId}
            onChange={(e) => {
              const selectedId = Number(e.target.value);
              console.log("✅ Selected ParentCategoryId:", selectedId);
              setParentCategoryId(selectedId);
            }}
            className="border px-3 py-2 w-full"
            required
          >
            <option value="">Select Parent Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="block mb-1">Sub-Category Name</label>
          <input
            value={subCategoryName}
            onChange={(e) => setSubCategoryName(e.target.value)}
            className="border px-3 py-2 w-full"
            placeholder="Sub-Category Name"
            required
          />
        </div>

        <div className="mb-3">
          <label className="block mb-1">Description</label>
          <textarea
            value={subCategoryDescription}
            onChange={(e) => setSubCategoryDescription(e.target.value)}
            className="border px-3 py-2 w-full"
            placeholder="Description"
            rows="3"
          />
        </div>

        {/* Main Image */}
        <div className="mb-3">
          <label className="block mb-1">Main Image</label>
          <input
            type="file"
            onChange={(e) => setSubCategoryMainImage(e.target.files[0])}
            className="border px-3 py-2 w-full"
            accept="image/*"
          />

          {/* 👀 Preview */}
          {subCategoryMainImage && (
            <div className="mt-2">
              <img
                src={URL.createObjectURL(subCategoryMainImage)}
                alt="Main Preview"
                className="h-24 w-24 object-cover rounded border"
              />
            </div>
          )}
        </div>

        {/* Additional Images */}
        <div className="mb-3">
          <label className="block mb-1">Additional Images</label>
          <input
            type="file"
            multiple
            onChange={(e) => setSubCategoryImages(Array.from(e.target.files))}
            className="border px-3 py-2 w-full"
            accept="image/*"
          />

          {/* 👀 Preview */}
          {subCategoryImages.length > 0 && (
            <div className="flex gap-2 flex-wrap mt-2">
              {subCategoryImages.map((file, idx) => (
                <img
                  key={idx}
                  src={URL.createObjectURL(file)}
                  alt={`Preview ${idx}`}
                  className="h-20 w-20 object-cover rounded border"
                />
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`${
            loading ? "bg-gray-400" : "bg-blue-600"
          } text-white py-2 rounded`}
        >
          {loading
            ? editSubCategoryMode
              ? "Updating..."
              : "Adding..."
            : editSubCategoryMode
              ? "Update Sub-Category"
              : "Add Sub-Category"}
        </button>
      </form>
    </div>
  );
};

export default AddSubCategory;
