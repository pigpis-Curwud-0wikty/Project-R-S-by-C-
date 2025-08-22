import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { backendUrl } from "../App";

// Import components
import AddCategory from "../components/category/AddCategory";
import ListCategory from "../components/category/ListCategory";
import AddSubCategory from "../components/category/AddSubCategory";
import ListSubCategory from "../components/category/ListSubCategory";

const Categorys = ({ token }) => {
  const [activeTab, setActiveTab] = useState("add");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [images, setImages] = useState([]);
  const [mainImage, setMainImage] = useState(null);

  // edit states
  const [editMode, setEditMode] = useState(false);
  const [editCategoryId, setEditCategoryId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // sub-category states
  const [subCategories, setSubCategories] = useState([]);
  const [parentCategoryId, setParentCategoryId] = useState("");
  const [subCategoryName, setSubCategoryName] = useState("");
  const [subCategoryDescription, setSubCategoryDescription] = useState("");
  const [subCategoryDisplayOrder, setSubCategoryDisplayOrder] = useState(1);
  const [subCategoryImages, setSubCategoryImages] = useState([]);
  const [subCategoryMainImage, setSubCategoryMainImage] = useState(null);
  const [editSubCategoryId, setEditSubCategoryId] = useState(null);
  const [editSubCategoryMode, setEditSubCategoryMode] = useState(false);

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const cats = res.data?.responseBody?.data || [];
      setCategories(cats);

      console.log(
        "📌 Available categories:",
        cats.map((c) => ({ id: c.id, name: c.name }))
      );
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Error fetching categories");
    }
  };

  // ✅ Fetch sub-categories
  const fetchSubCategories = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/subcategories`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log(
        "📡 Raw subcategories API response:",
        JSON.stringify(res.data, null, 2)
      );

      // هنا الحل الصح
      let subCats = res.data?.data || [];

      console.log("📌 Refetched sub-categories (parsed):", subCats);

      if (subCats.length === 0) {
        console.warn("⚠️ No subcategories found (but request succeeded)");
      }

      setSubCategories(subCats);
    } catch (error) {
      console.error("❌ Error fetching sub-categories:", error);
      toast.error("Error fetching sub-categories");
    }
  };

  useEffect(() => {
    if (!token) {
      toast.error("Please login again.");
      return;
    }
    fetchCategories();
    fetchSubCategories();
  }, [token]);

  const handleEditSubCategory = (subCat) => {
    setEditSubCategoryMode(true);
    setEditSubCategoryId(subCat.id);
    setSubCategoryName(subCat.name);
    setSubCategoryDescription(subCat.description);
    setSubCategoryDisplayOrder(subCat.displayOrder);
    setParentCategoryId(Number(subCat.parentCategoryId));
    setActiveTab("add-sub");
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Category Management</h1>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setActiveTab("add")}
          className={`px-4 py-2 rounded ${activeTab === "add" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Add Category
        </button>
        <button
          onClick={() => setActiveTab("list")}
          className={`px-4 py-2 rounded ${activeTab === "list" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Categories List
        </button>
        <button
          onClick={() => setActiveTab("add-sub")}
          className={`px-4 py-2 rounded ${activeTab === "add-sub" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Add Sub-Category
        </button>
        <button
          onClick={() => {
            setActiveTab("sub-list");
            fetchSubCategories(); // Fetch subcategories when switching to this tab
          }}
          className={`px-4 py-2 rounded ${activeTab === "sub-list" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Sub-Categories List
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "add" && (
        <AddCategory
          token={token}
          fetchCategories={fetchCategories}
          setActiveTab={setActiveTab}
        />
      )}

      {activeTab === "list" && (
        <ListCategory
          token={token}
          categories={categories}
          setCategories={setCategories}
          setActiveTab={setActiveTab}
          setEditMode={setEditMode}
          setEditCategoryId={setEditCategoryId}
          setName={setName}
          setDescription={setDescription}
          setDisplayOrder={setDisplayOrder}
          setShowModal={setShowModal}
        />
      )}

      {activeTab === "add-sub" && (
        <AddSubCategory
          token={token}
          categories={categories}
          fetchSubCategories={fetchSubCategories}
          setActiveTab={setActiveTab}
          parentCategoryId={parentCategoryId}
          setParentCategoryId={setParentCategoryId}
          subCategoryName={subCategoryName}
          setSubCategoryName={setSubCategoryName}
          subCategoryDescription={subCategoryDescription}
          setSubCategoryDescription={setSubCategoryDescription}
          subCategoryDisplayOrder={subCategoryDisplayOrder}
          setSubCategoryDisplayOrder={setSubCategoryDisplayOrder}
          subCategoryImages={subCategoryImages}
          setSubCategoryImages={setSubCategoryImages}
          subCategoryMainImage={subCategoryMainImage}
          setSubCategoryMainImage={setSubCategoryMainImage}
          editSubCategoryMode={editSubCategoryMode}
          editSubCategoryId={editSubCategoryId}
        />
      )}

      {activeTab === "sub-list" && (
        <ListSubCategory
          token={token}
          subCategories={subCategories}
          setSubCategories={setSubCategories}
          categories={categories}
          setActiveTab={setActiveTab}
          handleEditSubCategory={handleEditSubCategory}
          setSubCategories={setSubCategories}
        />
      )}

      {/* Modal for Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-[600px] max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Edit Category</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();

                if (!token) {
                  toast.error("You must log in first!");
                  return;
                }

                const cleanText = (text) => text.replace(/\s+/g, " ").trim();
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

                  axios
                    .put(
                      `${backendUrl}/api/categories/${editCategoryId}`,
                      formData,
                      {
                        headers: {
                          "Content-Type": "multipart/form-data",
                          Authorization: `Bearer ${token}`,
                        },
                      }
                    )
                    .then(() => {
                      toast.success("Category updated successfully!");
                      setName("");
                      setDescription("");
                      setDisplayOrder(1);
                      setImages([]);
                      setMainImage(null);
                      setEditMode(false);
                      setEditCategoryId(null);
                      setShowModal(false);
                      fetchCategories();
                      setActiveTab("list");
                    })
                    .catch((error) => {
                      console.error("❌ Error updating category:", error);
                      const apiError =
                        error.response?.data?.responseBody?.errors
                          ?.messages?.[0] ||
                        error.response?.data?.responseBody?.message ||
                        "Error updating category";
                      toast.error(apiError);
                    })
                    .finally(() => {
                      setLoading(false);
                    });
                } catch (error) {
                  console.error("❌ Error in form submission:", error);
                  toast.error("Error in form submission");
                  setLoading(false);
                }
              }}
              className="flex flex-col gap-3"
            >
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border px-3 py-2"
                placeholder="Name"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border px-3 py-2"
                placeholder="Description"
              />
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                className="border px-3 py-2"
                min="1"
              />

              <button
                type="submit"
                className="bg-blue-600 text-white py-2 rounded"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="bg-gray-400 text-white py-2 rounded mt-2"
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categorys;
