import { useState, useEffect } from "react";
import {
  Building2, Mail, Edit3, User, FileText, ArrowLeft,
  ShieldCheck, ShieldX, Clock, ShieldAlert, CheckCircle, Loader, AlertCircle,
  Globe, Linkedin, MapPin, Users, Calendar, Briefcase, ExternalLink
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import toast from "react-hot-toast";
import uploadImage from "../../utils/uploadimage";
import DashboardLayout from "../../components/layout/DashboardLayout";
import EditProfileDetails from "./EditProfileDetails";
import { motion } from "framer-motion";

/* ─── Verification status config ─── */
const VERIFY_CONFIG = {
  none: {
    icon: ShieldAlert,
    color: "text-gray-500 dark:text-zinc-400",
    dot: "bg-gray-400 dark:bg-zinc-500",
    iconBg: "bg-gray-100 dark:bg-zinc-800 border-gray-200 dark:border-zinc-700",
    badge: "bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:text-zinc-300 border-gray-200 dark:border-zinc-700",
    label: "Not Verified",
    desc: "Complete your company details and submit for verification to start posting jobs.",
  },
  pending: {
    icon: Clock,
    color: "text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
    iconBg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60",
    badge: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800/60",
    label: "Pending Review",
    desc: "Your verification request is under review. We'll notify you within 24 hours.",
  },
  approved: {
    icon: ShieldCheck,
    color: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60",
    badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60",
    label: "Verified",
    desc: "Your company is verified. You can publish and manage job postings.",
  },
  rejected: {
    icon: ShieldX,
    color: "text-rose-600 dark:text-rose-400",
    dot: "bg-rose-500",
    iconBg: "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60",
    badge: "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200 dark:border-rose-800/60",
    label: "Rejected",
    desc: "Your verification was rejected. Update your profile and submit again.",
  },
};

const EmployerProfilePage = () => {
  const { user, updateUser, checkAuthStatus } = useAuth();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    avatar: user?.avatar || "",
    companyName: user?.companyName || "",
    companyDescription: user?.companyDescription || "",
    companyLogo: user?.companyLogo || "",
    companyWebsite: user?.companyWebsite || "",
    companyLinkedIn: user?.companyLinkedIn || "",
    companyIndustry: user?.companyIndustry || "",
    companySize: user?.companySize || "",
    companyLocation: user?.companyLocation || "",
    companyFoundedYear: user?.companyFoundedYear || "",
  });

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ ...profileData });

  // Sync latest user verification status and profile data on mount
  useEffect(() => {
    if (checkAuthStatus) {
      checkAuthStatus();
    }
  }, []);

  // Keep state updated if user context refreshes
  useEffect(() => {
    if (user) {
      const data = {
        name: user.name || "",
        email: user.email || "",
        avatar: user.avatar || "",
        companyName: user.companyName || "",
        companyDescription: user.companyDescription || "",
        companyLogo: user.companyLogo || "",
        companyWebsite: user.companyWebsite || "",
        companyLinkedIn: user.companyLinkedIn || "",
        companyIndustry: user.companyIndustry || "",
        companySize: user.companySize || "",
        companyLocation: user.companyLocation || "",
        companyFoundedYear: user.companyFoundedYear || "",
      };
      setProfileData(data);
      if (!editMode) {
        setFormData(data);
      }
    }
  }, [user, editMode]);
  const [uploading, setUploading] = useState({ avatar: false, logo: false });
  const [saving, setSaving] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);

  // Live verification status from user context
  const verificationStatus = user?.verificationStatus || "none";
  const verificationNote = user?.verificationNote || "";
  const verifyCfg = VERIFY_CONFIG[verificationStatus] || VERIFY_CONFIG.none;
  const VerifyIcon = verifyCfg.icon;

  // Profile completeness check
  const isProfileComplete =
    !!(profileData.companyName && profileData.companyDescription && profileData.companyLogo);

  const canRequestVerification =
    isProfileComplete &&
    verificationStatus !== "approved" &&
    verificationStatus !== "pending";

  const missingFields = [];
  if (!profileData.companyName) missingFields.push("Company Name");
  if (!profileData.companyDescription) missingFields.push("Company Description");
  if (!profileData.companyLogo) missingFields.push("Company Logo");

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (file, type) => {
    setUploading((prev) => ({ ...prev, [type]: true }));
    try {
      const imgUploadRes = await uploadImage(file);
      const imageUrl = imgUploadRes.imageUrl || "";
      const field = type === "avatar" ? "avatar" : "companyLogo";
      handleInputChange(field, imageUrl);
    } catch (error) {
      console.error("Image upload failed:", error);
    } finally {
      setUploading((prev) => ({ ...prev, [type]: false }));
    }
  };

  const handleImageChange = (e, type) => {
    const file = e.target.files[0];
    if (file) handleImageUpload(file, type);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, formData);
      if (response.status === 200) {
        toast.success("Profile Updated Successfully!");
        setProfileData({ ...formData });
        updateUser({ ...formData });
        setEditMode(false);
      }
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({ ...profileData });
    setEditMode(false);
  };

  const handleRequestVerification = async () => {
    setVerifyLoading(true);
    try {
      const res = await axiosInstance.post(API_PATHS.AUTH.REQUEST_VERIFICATION);
      toast.success(res.data.message || "Verification request submitted!");
      updateUser({ verificationStatus: "pending" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit verification request");
    } finally {
      setVerifyLoading(false);
    }
  };

  if (editMode) {
    return (
      <EditProfileDetails
        formData={formData}
        handleImageChange={handleImageChange}
        handleInputChange={handleInputChange}
        handleSave={handleSave}
        handleCancel={handleCancel}
        saving={saving}
        uploading={uploading}
      />
    );
  }

  return (
    <DashboardLayout activeMenu="company-profile">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white font-medium text-sm group transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Company Profile</h2>
            <p className="text-gray-500 dark:text-zinc-400 text-sm mt-0.5">
              Manage your personal details, company branding, and verification status
            </p>
          </div>
          <button
            onClick={() => setEditMode(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-sm hover:shadow transition-all duration-200 text-sm cursor-pointer self-start sm:self-auto"
          >
            <Edit3 className="w-4 h-4" />
            Edit Profile
          </button>
        </div>

        {/* ─── Verification Card ─── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm p-5 sm:p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4 flex-1 min-w-0">
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0 ${verifyCfg.iconBg}`}>
                <VerifyIcon className={`w-5 h-5 ${verifyCfg.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="font-bold text-gray-900 dark:text-white text-sm">Company Verification</h3>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${verifyCfg.badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${verifyCfg.dot}`} />
                    {verifyCfg.label}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">{verifyCfg.desc}</p>

                {/* Rejection note */}
                {verificationStatus === "rejected" && verificationNote && (
                  <div className="mt-3 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-xl px-3.5 py-2.5">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span><strong>Admin note:</strong> {verificationNote}</span>
                  </div>
                )}

                {/* Missing fields warning */}
                {verificationStatus !== "approved" && verificationStatus !== "pending" && missingFields.length > 0 && (
                  <div className="mt-2.5 flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    <span>Complete these fields first: <strong>{missingFields.join(", ")}</strong></span>
                  </div>
                )}
              </div>
            </div>

            {/* CTA / Status */}
            <div className="flex-shrink-0">
              {verificationStatus === "approved" ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-3.5 py-2 rounded-xl">
                  <CheckCircle className="w-4 h-4" /> Verified Account
                </span>
              ) : verificationStatus === "pending" ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3.5 py-2 rounded-xl">
                  <Clock className="w-4 h-4" /> Under Review
                </span>
              ) : (
                <button
                  onClick={handleRequestVerification}
                  disabled={!canRequestVerification || verifyLoading}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm cursor-pointer"
                >
                  {verifyLoading ? (
                    <><Loader className="w-4 h-4 animate-spin" /> Submitting…</>
                  ) : (
                    <><ShieldCheck className="w-4 h-4" /> Request Verification</>
                  )}
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Profile Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Personal Info */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                Personal Information
              </h3>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative flex-shrink-0">
                {profileData.avatar ? (
                  <img
                    src={profileData.avatar}
                    alt="Avatar"
                    className="w-16 h-16 rounded-full object-cover ring-2 ring-gray-100 dark:ring-zinc-800 border border-gray-200 dark:border-zinc-700 shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center">
                    <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                      {(profileData.name || "U").charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-gray-900 dark:text-white text-base truncate">
                  {profileData.name || "Your Name"}
                </h4>
                <div className="flex items-center gap-1.5 text-gray-500 dark:text-zinc-400 mt-1">
                  <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="text-sm truncate">{profileData.email}</span>
                </div>
                <span className="inline-block mt-2 text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 px-2.5 py-0.5 rounded-full">
                  Employer
                </span>
              </div>
            </div>
          </div>

          {/* Company Info */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                Company Information
              </h3>
            </div>
            <div className="flex items-center gap-4">
              {profileData.companyLogo ? (
                <img
                  src={profileData.companyLogo}
                  alt="Company Logo"
                  className="w-16 h-16 rounded-xl object-contain bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 p-1.5 shadow-sm flex-shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-7 h-7 text-blue-500 dark:text-blue-400" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-gray-900 dark:text-white text-base truncate">
                  {profileData.companyName || "Company Name not set"}
                </h4>
                <div className="flex items-center gap-1.5 text-gray-500 dark:text-zinc-400 mt-1">
                  <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="text-sm">Registered Company</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Company Description */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
              About Company
            </h3>
          </div>
          {profileData.companyDescription ? (
            <p className="text-gray-600 dark:text-zinc-300 leading-relaxed text-sm whitespace-pre-wrap">
              {profileData.companyDescription}
            </p>
          ) : (
            <div className="py-10 flex flex-col items-center text-center border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50/50 dark:bg-zinc-950/40">
              <FileText className="w-8 h-8 text-gray-300 dark:text-zinc-600 mb-2" />
              <p className="text-sm font-medium text-gray-500 dark:text-zinc-400">No company description added yet.</p>
              <button
                onClick={() => setEditMode(true)}
                className="mt-3 text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
              >
                Add description
              </button>
            </div>
          )}
        </div>

        {/* Company Details & Links */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center">
              <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xs font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
              Company Details & Links
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Industry */}
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-zinc-950/60 border border-gray-200 dark:border-zinc-800">
              <p className="text-[11px] font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <Briefcase className="w-3.5 h-3.5" /> Industry
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {profileData.companyIndustry || <span className="text-gray-400 dark:text-zinc-600 font-normal">Not specified</span>}
              </p>
            </div>

            {/* Company Size */}
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-zinc-950/60 border border-gray-200 dark:border-zinc-800">
              <p className="text-[11px] font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <Users className="w-3.5 h-3.5" /> Company Size
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {profileData.companySize || <span className="text-gray-400 dark:text-zinc-600 font-normal">Not specified</span>}
              </p>
            </div>

            {/* Headquarters / Location */}
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-zinc-950/60 border border-gray-200 dark:border-zinc-800">
              <p className="text-[11px] font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <MapPin className="w-3.5 h-3.5" /> Headquarters
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {profileData.companyLocation || <span className="text-gray-400 dark:text-zinc-600 font-normal">Not specified</span>}
              </p>
            </div>

            {/* Founded Year */}
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-zinc-950/60 border border-gray-200 dark:border-zinc-800">
              <p className="text-[11px] font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <Calendar className="w-3.5 h-3.5" /> Founded
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {profileData.companyFoundedYear || <span className="text-gray-400 dark:text-zinc-600 font-normal">Not specified</span>}
              </p>
            </div>

            {/* Website URL */}
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-zinc-950/60 border border-gray-200 dark:border-zinc-800">
              <p className="text-[11px] font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <Globe className="w-3.5 h-3.5" /> Website
              </p>
              {profileData.companyWebsite ? (
                <a
                  href={/^https?:\/\//i.test(profileData.companyWebsite) ? profileData.companyWebsite : `https://${profileData.companyWebsite}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline max-w-full truncate"
                >
                  <span className="truncate">{profileData.companyWebsite.replace(/^https?:\/\//i, "")}</span>
                  <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                </a>
              ) : (
                <p className="text-sm text-gray-400 dark:text-zinc-600">Not added</p>
              )}
            </div>

            {/* LinkedIn URL */}
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-zinc-950/60 border border-gray-200 dark:border-zinc-800">
              <p className="text-[11px] font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <Linkedin className="w-3.5 h-3.5" /> LinkedIn
              </p>
              {profileData.companyLinkedIn ? (
                <a
                  href={/^https?:\/\//i.test(profileData.companyLinkedIn) ? profileData.companyLinkedIn : `https://${profileData.companyLinkedIn}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline max-w-full truncate"
                >
                  <span className="truncate">{profileData.companyLinkedIn.replace(/^https?:\/\//i, "")}</span>
                  <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                </a>
              ) : (
                <p className="text-sm text-gray-400 dark:text-zinc-600">Not added</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EmployerProfilePage;