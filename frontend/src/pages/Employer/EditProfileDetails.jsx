import React from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { ArrowLeft, Building2 } from "lucide-react";

const EditProfileDetails = ({
  formData,
  handleImageChange,
  handleInputChange,
  handleSave,
  handleCancel,
  saving,
  uploading,
}) => {
  return (
    <DashboardLayout activeMenu="company-profile">
      {formData && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Back Button */}
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white font-medium text-sm group transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Profile
          </button>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 p-6 md:p-8">
            <div className="space-y-8">
              {/* Header */}
              <div className="border-b border-gray-100 dark:border-zinc-800 pb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Profile</h1>
                <p className="text-gray-500 dark:text-zinc-400 mt-1">Update your company and personal details here.</p>
              </div>

              {/* Edit Form */}
              <div className="space-y-8">
                <div className="space-y-8">
                  {/* Personal Information */}
<div className="bg-gray-50/50 dark:bg-zinc-950/50 rounded-xl p-6 border border-gray-100 dark:border-zinc-800">
  <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Personal Information</h2>

  {/* Avatar Upload */}
  <div className="flex items-center gap-6 mb-6">
    <div className="relative">
      {formData?.avatar ? (
        <img
          src={formData.avatar}
          alt="Avatar"
          className="w-20 h-20 rounded-full object-cover border-2 border-gray-200 dark:border-zinc-700 shadow-sm"
        />
      ) : (
        <div className="w-20 h-20 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center">
          <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {(formData?.name || "U").charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      {uploading?.avatar && (
        <div className="absolute inset-0 bg-white/60 dark:bg-black/60 rounded-full flex items-center justify-center">
          <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600"></div>
        </div>
      )}
    </div>

    <div>
      <label className="cursor-pointer">
        <span className="inline-block px-4 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm font-medium text-gray-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors shadow-sm">Choose avatar</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleImageChange(e, "avatar")}
          className="hidden"
        />
      </label>
    </div>
  </div>

      {/* Name Input */}
<div className="mb-4">
  <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Full Name</label>
  <input
    type="text"
    value={formData.name}
    onChange={(e) => handleInputChange("name", e.target.value)}
    className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-colors outline-none"
    placeholder="Enter your full name"
  />
</div>

{/* Email (Read-only) */}
<div>
  <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Email Address</label>
  <input
    type="email"
    value={formData.email}
    disabled
    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-800/60 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-500 dark:text-zinc-400 cursor-not-allowed"
  />
</div>
</div>

      {/* Company Information */}
<div className="bg-gray-50/50 dark:bg-zinc-950/50 rounded-xl p-6 border border-gray-100 dark:border-zinc-800">
  <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Company Information</h2>

  {/* Company Logo Upload */}
  <div className="flex items-center gap-6 mb-6">
    <div className="relative">
      {formData.companyLogo ? (
        <img
          src={formData.companyLogo}
          alt="Company Logo"
          className="w-20 h-20 rounded-xl object-contain border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-2 shadow-sm"
        />
      ) : (
        <div className="w-20 h-20 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center">
          <Building2 className="w-8 h-8 text-blue-500 dark:text-blue-400" />
        </div>
      )}
      {uploading.logo && (
        <div className="absolute inset-0 bg-white/60 dark:bg-black/60 rounded-xl flex items-center justify-center">
          <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600"></div>
        </div>
      )}
    </div>

    <div>
      <label className="cursor-pointer">
        <span className="inline-block px-4 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm font-medium text-gray-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors shadow-sm">Choose company logo</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleImageChange(e, "logo")}
          className="hidden"
        />
      </label>
    </div>
  </div>

      {/* Company Name */}
<div className="mb-4">
  <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Company Name</label>
  <input
    type="text"
    value={formData.companyName}
    onChange={(e) => handleInputChange("companyName", e.target.value)}
    className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-colors outline-none"
    placeholder="Enter company name"
  />
</div>

{/* Company Description */}
<div className="mb-5">
  <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Company Description</label>
  <textarea
    value={formData.companyDescription}
    onChange={(e) => handleInputChange("companyDescription", e.target.value)}
    rows={4}
    className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-colors resize-none outline-none"
    placeholder="Describe your company."
  />
</div>

{/* Company Details & Links */}
<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Industry</label>
    <input
      type="text"
      value={formData.companyIndustry || ""}
      onChange={(e) => handleInputChange("companyIndustry", e.target.value)}
      className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-colors outline-none"
      placeholder="e.g., SaaS, FinTech, EdTech"
    />
  </div>

  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Company Size</label>
    <select
      value={formData.companySize || ""}
      onChange={(e) => handleInputChange("companySize", e.target.value)}
      className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-colors outline-none cursor-pointer"
    >
      <option value="">Select company size</option>
      <option value="1–10 employees">1–10 employees</option>
      <option value="11–50 employees">11–50 employees</option>
      <option value="51–200 employees">51–200 employees</option>
      <option value="201–500 employees">201–500 employees</option>
      <option value="500+ employees">500+ employees</option>
    </select>
  </div>

  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Headquarters / Location</label>
    <input
      type="text"
      value={formData.companyLocation || ""}
      onChange={(e) => handleInputChange("companyLocation", e.target.value)}
      className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-colors outline-none"
      placeholder="e.g., Bengaluru, India"
    />
  </div>

  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Founded Year</label>
    <input
      type="text"
      value={formData.companyFoundedYear || ""}
      onChange={(e) => handleInputChange("companyFoundedYear", e.target.value)}
      className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-colors outline-none"
      placeholder="e.g., 2021"
      maxLength={4}
    />
  </div>

  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Website URL</label>
    <input
      type="url"
      value={formData.companyWebsite || ""}
      onChange={(e) => handleInputChange("companyWebsite", e.target.value)}
      className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-colors outline-none"
      placeholder="https://yourcompany.com"
    />
  </div>

  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">LinkedIn URL</label>
    <input
      type="url"
      value={formData.companyLinkedIn || ""}
      onChange={(e) => handleInputChange("companyLinkedIn", e.target.value)}
      className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-gray-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-colors outline-none"
      placeholder="https://linkedin.com/company/yourcompany"
    />
  </div>
</div>

</div>

                </div>

        {/* Action Buttons */}
<div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-6 border-t border-gray-100 dark:border-zinc-800 mt-8">
  <button onClick={handleCancel} className="px-5 py-2.5 border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-zinc-200 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors font-medium flex items-center justify-center gap-2 cursor-pointer">
    <span>Cancel</span>
  </button>

  <button
    onClick={handleSave}
    disabled={saving || uploading.avatar || uploading.logo}
    className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-70 shadow-sm"
  >
    {saving && (
      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
    )}
    <span>{saving ? "Saving..." : "Save Changes"}</span>
  </button>
</div>

              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default EditProfileDetails;