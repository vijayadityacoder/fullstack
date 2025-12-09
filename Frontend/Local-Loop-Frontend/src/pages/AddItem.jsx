import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";
import { FiPlus, FiX, FiArrowLeft } from "react-icons/fi";
import { addItem } from "../api/items";
import { useUser } from "../context/UserContext";
import { fetchUser } from "../api/user";
import categoriesData from "../utils/categories";

const validationSchema = Yup.object({
  name: Yup.string().required("Item name is required"),
  category: Yup.string().required("Please select a category"),
  condition: Yup.string().required("Please select the item condition"),
  depositAmount: Yup.number()
    .required("Deposit amount is required")
    .min(0, "Must be 0 or greater"),
  addressLine: Yup.string().required("Address is required"),
  city: Yup.string().required("City is required"),
  state: Yup.string().required("State is required"),
  pincode: Yup.string().required("Pincode is required"),
});

const AddItem = () => {
  const navigate = useNavigate();
  const { addUserItem } = useUser();
  const [images, setImages] = useState([null]);
  const [loading, setLoading] = useState(false);
  const [showImageError, setShowImageError] = useState(false);
  const [userAddresses, setUserAddresses] = useState([]);
  const [addressType, setAddressType] = useState("new"); // 'existing' or 'new'
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const formInputClasses =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/30 outline-none transition";

  useEffect(() => {
    loadUserAddresses();
  }, []);

  const loadUserAddresses = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (userId) {
        const userRes = await fetchUser(userId);
        setUserAddresses(userRes.data.addresses || []);
      }
    } catch (err) {
      console.error("Failed to load addresses", err);
    }
  };

  const handleAddressTypeChange = (type) => {
    setAddressType(type);
    if (type === "existing") {
      // Clear manual address fields
      formik.setFieldValue("addressLine", "");
      formik.setFieldValue("city", "");
      formik.setFieldValue("state", "");
      formik.setFieldValue("pincode", "");
    } else {
      setSelectedAddressId("");
    }
  };

  const handleExistingAddressSelect = (addressId) => {
    setSelectedAddressId(addressId);
    const address = userAddresses.find((addr) => addr.id === addressId);
    if (address) {
      formik.setFieldValue("addressLine", address.addressLine);
      formik.setFieldValue("city", address.city);
      formik.setFieldValue("state", address.state);
      formik.setFieldValue("pincode", address.pincode);
    }
  };

  const formik = useFormik({
    initialValues: {
      name: "",
      description: "",
      category: "",
      subcategory: "",
      condition: "",
      available: true,

      depositAmount: "",
      pickupInstructions: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const payload = { ...values };

        if (addressType === "existing" && selectedAddressId) {
          payload.addressId = selectedAddressId;

          delete payload.addressLine;
          delete payload.city;
          delete payload.state;
          delete payload.pincode;
        } else {
          delete payload.addressId;
        }

        const formData = new FormData();
        formData.append("item", JSON.stringify(payload));

        images
          .filter((img) => img !== null)
          .forEach((file) => formData.append("images", file));

        const res = await addItem(formData);

        toast.success("Item listed successfully");
        addUserItem(res.data);
        navigate(-1);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to list item");
      } finally {
        setLoading(false);
      }
    },
  });

  // ✅ FIXED: Proper validation + image check
  const handleSubmit = async () => {
    setShowImageError(true);

    const hasImages = images.some((img) => img !== null);

    // 🔥 Mark ALL fields touched → ensures Formik errors show
    const allTouched = {};
    Object.keys(formik.initialValues).forEach(
      (key) => (allTouched[key] = true)
    );
    formik.setTouched(allTouched);

    // Run form validation
    const errors = await formik.validateForm();

    // If any form errors → stop submit
    if (Object.keys(errors).length > 0) {
      toast.error("Please fill all required fields");
      return;
    }

    // If image missing → stop submit
    if (!hasImages) {
      toast.error("At least one image is required");
      return;
    }

    // If everything is valid → submit Formik
    formik.handleSubmit();
  };

  const hasImagesError = !images.some((img) => img !== null);

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="page-shell max-w-4xl">
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="rounded-full p-2 text-slate-600 hover:bg-white hover:text-brand-purple transition"
          >
            <FiArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-slate-900">List an Item</h1>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              {/* ITEM NAME */}
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Item Name *
                </label>
                <input
                  className={formInputClasses}
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  name="name"
                  placeholder="Enter item name"
                />
                {formik.touched.name && formik.errors.name && (
                  <p className="mt-1 text-xs text-red-500">
                    {formik.errors.name}
                  </p>
                )}
              </div>

              {/* CATEGORY */}
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Category *
                </label>
                <select
                  className={formInputClasses}
                  value={formik.values.category}
                  onChange={(e) => {
                    formik.setFieldValue("category", e.target.value);
                    formik.setFieldValue("subcategory", "");
                  }}
                  name="category"
                >
                  <option value="">Select category</option>
                  {Object.keys(categoriesData).map((c) => (
                    <option value={c} key={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {formik.touched.category && formik.errors.category && (
                  <p className="mt-1 text-xs text-red-500">
                    {formik.errors.category}
                  </p>
                )}
              </div>

              {/* SUBCATEGORY */}
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Subcategory *
                </label>
                <select
                  className={formInputClasses}
                  value={formik.values.subcategory}
                  onChange={formik.handleChange}
                  name="subcategory"
                  disabled={!formik.values.category}
                >
                  <option value="">Select subcategory</option>
                  {formik.values.category &&
                    categoriesData[formik.values.category]?.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                </select>
              </div>

              {/* CONDITION */}
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Condition *
                </label>
                <select
                  className={formInputClasses}
                  value={formik.values.condition}
                  onChange={formik.handleChange}
                  name="condition"
                >
                  <option value="">Select condition</option>
                  {["New", "Like New", "Good", "Fair", "Poor"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                {formik.touched.condition && formik.errors.condition && (
                  <p className="mt-1 text-xs text-red-500">
                    {formik.errors.condition}
                  </p>
                )}
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  className={`${formInputClasses} min-h-[80px]`}
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  name="description"
                  placeholder="Describe your item"
                />
              </div>

              {/* MAX DAYS */}

              {/* DEPOSIT */}
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Deposit Amount *
                </label>
                <input
                  type="number"
                  className={formInputClasses}
                  value={formik.values.depositAmount}
                  onChange={formik.handleChange}
                  name="depositAmount"
                  placeholder="Enter deposit amount"
                />
                {formik.touched.depositAmount &&
                  formik.errors.depositAmount && (
                    <p className="mt-1 text-xs text-red-500">
                      {formik.errors.depositAmount}
                    </p>
                  )}
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="space-y-4">
              {/* ADDRESS SELECTION */}
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Address *
                </label>

                {/* Address Type Selection */}
                <div className="mt-2 flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="addressType"
                      value="new"
                      checked={addressType === "new"}
                      onChange={(e) => handleAddressTypeChange(e.target.value)}
                      className="text-brand-purple"
                    />
                    <span className="text-sm text-slate-700">New Address</span>
                  </label>
                  {userAddresses.length > 0 && (
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="addressType"
                        value="existing"
                        checked={addressType === "existing"}
                        onChange={(e) =>
                          handleAddressTypeChange(e.target.value)
                        }
                        className="text-brand-purple"
                      />
                      <span className="text-sm text-slate-700">
                        Existing Address
                      </span>
                    </label>
                  )}
                </div>

                {/* Existing Address Dropdown */}
                {addressType === "existing" && userAddresses.length > 0 && (
                  <div className="mt-3">
                    <select
                      className={formInputClasses}
                      value={selectedAddressId}
                      onChange={(e) =>
                        handleExistingAddressSelect(e.target.value)
                      }
                    >
                      <option value="">Select an address</option>
                      {userAddresses.map((address) => (
                        <option key={address.id} value={address.id}>
                          {address.addressLine}, {address.city}, {address.state}{" "}
                          - {address.pincode}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Manual Address Fields */}
                {addressType === "new" && (
                  <div className="mt-3 space-y-4">
                    <div>
                      <input
                        className={formInputClasses}
                        value={formik.values.addressLine}
                        onChange={formik.handleChange}
                        name="addressLine"
                        placeholder="Street address / Colony name"
                      />
                      {formik.touched.addressLine &&
                        formik.errors.addressLine && (
                          <p className="mt-1 text-xs text-red-500">
                            {formik.errors.addressLine}
                          </p>
                        )}
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div>
                        <input
                          className={formInputClasses}
                          placeholder="City"
                          value={formik.values.city}
                          onChange={formik.handleChange}
                          name="city"
                        />
                        {formik.touched.city && formik.errors.city && (
                          <p className="mt-1 text-xs text-red-500">
                            {formik.errors.city}
                          </p>
                        )}
                      </div>
                      <div>
                        <input
                          className={formInputClasses}
                          placeholder="State"
                          value={formik.values.state}
                          onChange={formik.handleChange}
                          name="state"
                        />
                        {formik.touched.state && formik.errors.state && (
                          <p className="mt-1 text-xs text-red-500">
                            {formik.errors.state}
                          </p>
                        )}
                      </div>
                      <div>
                        <input
                          className={formInputClasses}
                          placeholder="Pincode"
                          value={formik.values.pincode}
                          onChange={formik.handleChange}
                          name="pincode"
                        />
                        {formik.touched.pincode && formik.errors.pincode && (
                          <p className="mt-1 text-xs text-red-500">
                            {formik.errors.pincode}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* IMAGES */}
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Item Images *
                </label>
                <div className="space-y-3">
                  {images.map((image, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="relative w-full">
                        <input
                          type="file"
                          accept="image/*"
                          id={`file-${index}`}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          onChange={(e) => {
                            if (e.target.files[0]) {
                              const newImgs = [...images];
                              newImgs[index] = e.target.files[0];
                              setImages(newImgs);
                            }
                          }}
                        />
                        <div className="flex items-center w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                          <label
                            htmlFor={`file-${index}`}
                            className="px-4 py-2.5 bg-slate-50 border-r border-slate-200 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-100 transition"
                          >
                            Choose file
                          </label>
                          <div className="flex-1 px-4 py-2.5 text-sm text-slate-500">
                            {images[index]
                              ? images[index].name
                              : "No file chosen"}
                          </div>
                        </div>
                      </div>
                      {images.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setImages(images.filter((_, i) => i !== index))
                          }
                          className="rounded-full p-2 text-red-500 hover:bg-red-50"
                        >
                          <FiX size={16} />
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => setImages([...images, null])}
                    className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600"
                  >
                    <FiPlus size={16} />
                    Add another image
                  </button>
                </div>

                {showImageError && hasImagesError && (
                  <p className="mt-1 text-xs text-red-500">
                    At least one image is required
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* BUTTONS */}
          <div className="mt-8 flex gap-3 justify-end">
            <button
              onClick={() => navigate(-1)}
              className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="rounded-xl bg-emerald-100 px-6 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-200 disabled:opacity-60 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Listing...
                </>
              ) : (
                "List Item"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddItem;
