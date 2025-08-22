import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { backendUrl } from "../../App";

const ListSubCategory = ({
  token,
  subCategories,
  setSubCategories,
  categories,
  setActiveTab,
  handleEditSubCategory,
}) => {
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ✅ Fetch all subcategories on mount
  useEffect(() => {
    const fetchSubCategories = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/subcategories`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const subCats = res.data?.data || [];

        const normalized = subCats.map((sc) => ({
          ...sc,
          mainImage: sc.mainImage || sc.images?.find((i) => i.isMain) || null,
        }));

        setSubCategories(normalized);
      } catch (error) {
        console.error("Error fetching sub-categories:", error);
        toast.error("Error fetching sub-categories");
      }
    };
    fetchSubCategories();
  }, [token, setSubCategories]);

  // ✅ Delete sub-category
  const removeSubCategory = async (id) => {
    if (!id || id <= 0) {
      toast.error("Sub-category ID must be greater than 0");
      return;
    }

    setDeleteLoading(true);
    try {
      const res = await axios.delete(`${backendUrl}/api/subcategories/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data?.statuscode === 200) {
        toast.success("Sub-category removed successfully ✅");
        setSubCategories((prev) => prev.filter((c) => c.id !== id));
      } else {
        toast.error(
          res.data?.responseBody?.message ||
            `Sub-category with id ${id} not found or already deleted`
        );
        setSubCategories((prev) => prev.filter((c) => c.id !== id));
      }

      setDeleteId(null);
    } catch (error) {
      const status = error.response?.status;
      const msg =
        error.response?.data?.responseBody?.message ||
        (status === 404
          ? `This sub-category doesn't exist anymore.`
          : "Something went wrong while deleting sub-category");

      toast.error(msg);

      if (status === 404) {
        setSubCategories((prev) => prev.filter((c) => c.id !== id));
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const activateSubCategory = async (subCat) => {
    if (!subCat.mainImage) {
      toast.error(
        "Please upload a main image before activating this sub-category."
      );
      return;
    }

    try {
      const res = await axios.patch(
        `${backendUrl}/api/subcategories/${subCat.id}/activate`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data?.statuscode === 200) {
        toast.success("Sub-category activated ✅");
        setSubCategories((prev) =>
          prev.map((c) => (c.id === subCat.id ? { ...c, isActive: true } : c))
        );
      }
    } catch (error) {
      const msg =
        error.response?.data?.responseBody?.message ||
        "Failed to activate sub-category";
      toast.error(msg);
    }
  };

  const deactivateSubCategory = async (id) => {
    try {
      const res = await axios.patch(
        `${backendUrl}/api/subcategories/${id}/deactivate`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.statuscode === 200) {
        toast.success("Sub-category deactivated ❌");
        setSubCategories((prev) =>
          prev.map((c) => (c.id === id ? { ...c, isActive: false } : c))
        );
      }
    } catch (error) {
      toast.error("Failed to deactivate sub-category" , error.response?.data?.responseBody?.message || "");
    }
  };

  const getParentCategoryName = (categoryId) => {
    const parent = categories.find((cat) => cat.id === categoryId);
    return parent ? parent.name : "Unknown";
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Sub-Categories List</h2>
      <button
        onClick={() => setActiveTab("add-sub")}
        className="bg-green-500 text-white px-4 py-2 rounded mb-4"
      >
        Add New Sub-Category
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subCategories.length === 0 ? (
          <p>No sub-categories found.</p>
        ) : (
          subCategories.map((subCat) => (
            <div
              key={subCat.id}
              className="border p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow bg-white"
            >
              {/* ✅ صورة رئيسية */}
              {subCat.mainImage ? (
                <img
                  src={subCat.mainImage.url}
                  alt={subCat.name}
                  className="w-full h-40 object-cover rounded mb-3"
                />
              ) : (
                <div className="w-full h-40 bg-gray-200 flex items-center justify-center rounded mb-3 text-gray-500">
                  No Image
                </div>
              )}

              {/* ✅ اسم */}
              <h3 className="font-semibold text-lg mb-1">{subCat.name}</h3>

              {/* ✅ وصف */}
              <p className="text-sm text-gray-600 mb-2">
                {subCat.description || "No description available"}
              </p>

              {/* ✅ Parent Category */}
              <p className="text-sm text-gray-500 mb-1">
                Parent: {getParentCategoryName(subCat.categoryId)}
              </p>

              {/* ✅ حالة التفعيل */}
              <p
                className={`text-xs font-medium mb-3 ${
                  subCat.isActive ? "text-green-600" : "text-red-600"
                }`}
              >
                {subCat.isActive ? "Active ✅" : "Inactive ❌"}
              </p>

              {/* ✅ عدد الصور الإضافية */}
              {subCat.images && subCat.images.length > 1 && (
                <p className="text-xs text-gray-500 mb-3">
                  Additional Images: {subCat.images.length - 1}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleEditSubCategory(subCat)}
                  className="bg-blue-500 text-white px-3 py-1 rounded"
                >
                  Edit
                </button>
                <button
                  onClick={() => setDeleteId(subCat.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
                {subCat.isActive ? (
                  <button
                    onClick={() => deactivateSubCategory(subCat.id)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded"
                  >
                    Deactivate
                  </button>
                ) : (
                  <button
                    onClick={() => activateSubCategory(subCat)}
                    className="bg-green-500 text-white px-3 py-1 rounded"
                  >
                    Activate
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {deleteId && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-[350px]">
            <h3 className="text-lg font-semibold mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this sub-category?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={() => removeSubCategory(deleteId)}
                disabled={deleteLoading}
                className={`px-4 py-2 ${
                  deleteLoading ? "bg-red-300" : "bg-red-500 hover:bg-red-600"
                } text-white rounded-md`}
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListSubCategory;
