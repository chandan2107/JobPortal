import DashboardLayout from "../../components/layout/DashboardLayout";
import { useState, useEffect, useRef } from "react";
import {
  AlertCircle, MapPin, IndianRupee, Briefcase, Users, Eye, Send, ArrowLeft, ShieldAlert, ShieldCheck, Plus, X
} from "lucide-react";
import { API_PATHS } from "../../utils/apiPaths";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { CATEGORIES, JOB_TYPES } from "../../utils/data";
import toast from "react-hot-toast";
import InputField from "../../components/input/InputField";
import LocationInput from "../../components/input/LocationInput";
import SelectField from "../../components/input/SelectField";
import TextareaField from "../../components/input/TextareaField";
import JobPostingPreview from "../../components/cards/JobPostingPreview";
import { useAuth } from "../../context/AuthContext";

const parseNumberedList = (text = "") => {
  const lines = String(text)
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]\s*|[-•*]\s*)/, "").trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : [""];
};

const formatNumberedList = (items) =>
  items
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item, idx) => `${idx + 1}. ${item}`)
    .join("\n");

const isNumberedText = (text = "") => {
  const lines = String(text)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.length > 0 && lines.every((l) => /^\d+[.)]\s+/.test(l));
};

const JobPostingForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const jobId = location.state?.jobId || searchParams.get("jobId") || null;
  const initialJobData = location.state?.jobData || null;
  const { user, checkAuthStatus } = useAuth();
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Sync latest user verification status on page load
  useEffect(() => {
    const syncStatus = async () => {
      try {
        if (checkAuthStatus) {
          await checkAuthStatus();
        }
      } catch (err) {
        console.warn("Failed to sync auth status:", err);
      } finally {
        setCheckingAuth(false);
      }
    };
    syncStatus();
  }, []);

  const verificationStatus = user?.verificationStatus || "none";
  const isVerified = verificationStatus === "approved";

  const [formData, setFormData] = useState({
    jobTitle: initialJobData?.title || "",
    location: initialJobData?.location || "",
    category: initialJobData?.category || "",
    jobType: initialJobData?.type || "",
    description: initialJobData?.description || "",
    requirements: initialJobData?.requirements || "",
    salaryMin: initialJobData?.salaryMin != null ? String(initialJobData.salaryMin) : "",
    salaryMax: initialJobData?.salaryMax != null ? String(initialJobData.salaryMax) : "",
    salaryType: initialJobData?.salaryType || "month",
    vacancies: initialJobData?.vacancies != null ? String(initialJobData.vacancies) : "",
  });

  const [descMode, setDescMode] = useState(() =>
    isNumberedText(initialJobData?.description) ? "numbered" : "paragraph"
  );
  const [descriptionItems, setDescriptionItems] = useState(() =>
    parseNumberedList(initialJobData?.description)
  );
  const descriptionRefs = useRef([]);

  const [requirementItems, setRequirementItems] = useState(() =>
    parseNumberedList(initialJobData?.requirements)
  );
  const requirementRefs = useRef([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const syncListField = (field, setItems, nextItems) => {
    const safeItems = nextItems.length > 0 ? nextItems : [""];
    setItems(safeItems);
    handleInputChange(field, formatNumberedList(safeItems));
  };

  const handleListItemChange = (field, items, setItems, index, value) => {
    if (/[\r\n]/.test(value)) {
      const pastedLines = value
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*(?:\d+[.)]\s*|[-•*]\s*)/, "").trim())
        .filter(Boolean);
      if (pastedLines.length > 0) {
        const next = [...items.slice(0, index), ...pastedLines, ...items.slice(index + 1)];
        syncListField(field, setItems, next);
        return;
      }
    }
    const next = items.map((item, i) => (i === index ? value : item));
    syncListField(field, setItems, next);
  };

  const handleAddListItem = (field, items, setItems, refs, focusIndex = null) => {
    const targetIdx = focusIndex !== null ? focusIndex : items.length;
    const next = [...items];
    next.splice(targetIdx, 0, "");
    syncListField(field, setItems, next);
    setTimeout(() => {
      refs.current[targetIdx]?.focus();
    }, 0);
  };

  const handleRemoveListItem = (field, items, setItems, index) => {
    if (items.length <= 1) {
      syncListField(field, setItems, [""]);
      return;
    }
    syncListField(field, setItems, items.filter((_, i) => i !== index));
  };

  const handleDescModeChange = (mode) => {
    if (mode === descMode) return;
    if (mode === "numbered") {
      const parsed = parseNumberedList(formData.description);
      setDescriptionItems(parsed);
      handleInputChange("description", formatNumberedList(parsed));
    }
    setDescMode(mode);
  };

  const validateForm = (data) => {
    const errs = {};
    if (!data.jobTitle.trim()) errs.jobTitle = "Job title is required";
    if (!data.category) errs.category = "Please select a category";
    if (!data.jobType) errs.jobType = "Please select a job type";
    if (!data.description.trim()) errs.description = "Job description is required";
    if (!data.requirements.trim()) errs.requirements = "Requirements are required";
    if (data.salaryType === "lpa") {
      if (!data.salaryMin || parseFloat(data.salaryMin) <= 0) {
        errs.salary = "Please enter a valid CTC in LPA";
      }
    } else if (!data.salaryMin || !data.salaryMax) {
      errs.salary = "Both min and max salary are required";
    } else if (parseFloat(data.salaryMin) >= parseFloat(data.salaryMax)) {
      errs.salary = "Max salary must be greater than min salary";
    }
    if (data.vacancies && (isNaN(data.vacancies) || parseInt(data.vacancies) < 1)) {
      errs.vacancies = "Vacancies must be at least 1";
    }
    return errs;
  };

  const isFormValid = () => Object.keys(validateForm(formData)).length === 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }

    setIsSubmitting(true);
    const jobPayload = {
      title: formData.jobTitle.trim(),
      description: formData.description.trim(),
      requirements: formData.requirements.trim(),
      location: formData.location.trim(),
      category: formData.category,
      type: formData.jobType,
      salaryMin: Number(formData.salaryMin),
      salaryMax: formData.salaryType === "lpa" ? Number(formData.salaryMin) : Number(formData.salaryMax),
      salaryType: formData.salaryType || "month",
      vacancies: formData.vacancies ? Number(formData.vacancies) : undefined,
    };

    try {
      const response = jobId
        ? await axiosInstance.put(API_PATHS.JOBS.UPDATE_JOB(jobId), jobPayload)
        : await axiosInstance.post(API_PATHS.JOBS.POST_JOB, jobPayload);

      if (response.status === 201 || response.status === 200) {
        toast.success(jobId ? "Job Updated Successfully!" : "Job Posted Successfully!");
      }
      navigate("/manage-jobs");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post/update job.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchJobDetails = async () => {
      if (jobId) {
        try {
          const response = await axiosInstance.get(API_PATHS.JOBS.GET_JOB_BY_ID(jobId));
          const jobData = response.data;
          if (jobData && isMounted) {
            setFormData({
              jobTitle: jobData.title || "",
              location: jobData.location || "",
              category: jobData.category || "",
              jobType: jobData.type || "",
              description: jobData.description || "",
              requirements: jobData.requirements || "",
              salaryMin: jobData.salaryMin != null ? String(jobData.salaryMin) : "",
              salaryMax: jobData.salaryMax != null ? String(jobData.salaryMax) : "",
              salaryType: jobData.salaryType || "month",
              vacancies: jobData.vacancies != null ? String(jobData.vacancies) : "",
            });
            setRequirementItems(parseNumberedList(jobData.requirements));
            setDescriptionItems(parseNumberedList(jobData.description));
            setDescMode(isNumberedText(jobData.description) ? "numbered" : "paragraph");
          }
        } catch (error) {
          console.error("Error fetching job details:", error);
          if (isMounted) toast.error("Could not load job details for editing");
        }
      } else if (isMounted) {
        setFormData({
          jobTitle: "",
          location: "",
          category: "",
          jobType: "",
          description: "",
          requirements: "",
          salaryMin: "",
          salaryMax: "",
          salaryType: "month",
          vacancies: "",
        });
        setRequirementItems([""]);
        setDescriptionItems([""]);
        setDescMode("paragraph");
      }
    };
    fetchJobDetails();
    return () => { isMounted = false; };
  }, [jobId]);

  if (isPreview) {
    return (
      <DashboardLayout activeMenu="post-job">
        <JobPostingPreview formData={formData} setIsPreview={setIsPreview} />
      </DashboardLayout>
    );
  }

  if (checkingAuth) {
    return (
      <DashboardLayout activeMenu="post-job">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500 dark:text-zinc-400 font-medium">Verifying access...</p>
        </div>
      </DashboardLayout>
    );
  }

  // ─── Verification Gate ───
  if (!isVerified) {
    const STATUS = {
      none:     { icon: ShieldAlert, color: "text-gray-500 dark:text-zinc-400",  bg: "bg-gray-50 dark:bg-zinc-900",   border: "border-gray-200 dark:border-zinc-800", title: "Company Not Verified",    msg: "You need to get your company verified before you can post jobs." },
      pending:  { icon: ShieldAlert, color: "text-amber-500 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30",  border: "border-amber-200 dark:border-amber-800/60",title: "Verification Pending",      msg: "Your company verification is under review. You can post jobs once approved." },
      rejected: { icon: ShieldAlert, color: "text-red-500 dark:text-rose-400",   bg: "bg-red-50 dark:bg-rose-950/30",    border: "border-red-200 dark:border-rose-800/60",  title: "Verification Rejected",    msg: "Your company verification was rejected. Please update your profile and re-submit." },
    };
    const cfg = STATUS[verificationStatus] || STATUS.none;
    const Icon = cfg.icon;
    return (
      <DashboardLayout activeMenu="post-job">
        <div className="max-w-2xl mx-auto mt-8">
          <div className={`rounded-2xl border ${cfg.border} ${cfg.bg} p-8 text-center`}>
            <div className={`w-16 h-16 rounded-full ${cfg.bg} border ${cfg.border} flex items-center justify-center mx-auto mb-4`}>
              <Icon className={`w-8 h-8 ${cfg.color}`} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{cfg.title}</h2>
            <p className="text-gray-600 dark:text-zinc-300 text-sm mb-6 max-w-sm mx-auto">{cfg.msg}</p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button onClick={() => navigate("/company-profile")}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm">
                <ShieldCheck className="w-4 h-4" />
                Go to Company Profile
              </button>
              <button onClick={() => navigate(-1)}
                className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-zinc-200 text-sm font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Go Back
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activeMenu="post-job">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {jobId ? "Edit Job Posting" : "Post a New Job"}
            </h2>
            <p className="text-gray-500 dark:text-zinc-400 text-sm mt-0.5">
              {jobId ? "Update the details for this listing" : "Fill in the details to create your job posting"}
            </p>
          </div>
          <button
            onClick={() => setIsPreview(true)}
            disabled={!isFormValid()}
            className="flex items-center gap-2 px-4 py-2 border border-blue-500 dark:border-blue-400 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-sm"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
        </div>

        {/* Form Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-700" />
          <div className="p-6 sm:p-8 space-y-6">
            <InputField
              label="Job Title"
              id="jobTitle"
              placeholder="e.g., Senior Frontend Developer"
              value={formData.jobTitle}
              onChange={(e) => handleInputChange("jobTitle", e.target.value)}
              error={errors.jobTitle}
              required
              icon={Briefcase}
            />

            <LocationInput
              label="Location"
              id="location"
              placeholder="e.g., Moscow, Russia or Remote"
              value={formData.location}
              onChange={(e) => handleInputChange("location", e.target.value)}
              error={errors.location}
              icon={MapPin}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <SelectField
                label="Category"
                id="category"
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                options={CATEGORIES}
                placeholder="Select a category"
                error={errors.category}
                required
                icon={Briefcase}
              />
              <SelectField
                label="Job Type"
                id="jobType"
                value={formData.jobType}
                onChange={(e) => handleInputChange("jobType", e.target.value)}
                options={JOB_TYPES}
                placeholder="Select job type"
                error={errors.jobType}
                required
                icon={Briefcase}
              />
              <InputField
                label="Vacancies (Optional)"
                id="vacancies"
                type="number"
                min="1"
                placeholder="e.g., 3"
                value={formData.vacancies}
                onChange={(e) => handleInputChange("vacancies", e.target.value)}
                error={errors.vacancies}
                icon={Users}
              />
            </div>

            {/* Job Description (Paragraph or Numbered List) */}
            <div className="flex flex-col gap-2 w-full">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-medium text-gray-700 dark:text-zinc-300">
                  Job Description <span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="inline-flex items-center rounded-lg bg-gray-100 dark:bg-zinc-800 p-0.5 border border-gray-200 dark:border-zinc-700">
                  <button
                    type="button"
                    onClick={() => handleDescModeChange("paragraph")}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      descMode === "paragraph"
                        ? "bg-white dark:bg-zinc-900 text-gray-900 dark:text-white shadow-2xs"
                        : "text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    Paragraph
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDescModeChange("numbered")}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      descMode === "numbered"
                        ? "bg-white dark:bg-zinc-900 text-gray-900 dark:text-white shadow-2xs"
                        : "text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    Numbered List
                  </button>
                </div>
              </div>

              {descMode === "paragraph" ? (
                <>
                  <textarea
                    id="description"
                    placeholder="Describe the role and key responsibilities..."
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    rows={6}
                    className={`w-full rounded-xl border px-4 py-2 text-sm outline-none transition bg-white dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500 ${
                      errors.description
                        ? "border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-500/20"
                        : "border-gray-300 dark:border-zinc-800 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-500/20"
                    }`}
                  />
                  {!errors.description && (
                    <p className="text-xs text-gray-500 dark:text-zinc-400">
                      Include responsibilities, day-to-day tasks, and what the role entails
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {descriptionItems.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <span className="w-6 text-sm font-semibold text-gray-500 dark:text-zinc-400 text-right flex-shrink-0 select-none">
                          {idx + 1}.
                        </span>
                        <input
                          ref={(el) => (descriptionRefs.current[idx] = el)}
                          type="text"
                          value={item}
                          onChange={(e) =>
                            handleListItemChange("description", descriptionItems, setDescriptionItems, idx, e.target.value)
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddListItem("description", descriptionItems, setDescriptionItems, descriptionRefs, idx + 1);
                            }
                          }}
                          placeholder={
                            idx === 0
                              ? "e.g., Build and maintain scalable React web applications"
                              : "Add another responsibility..."
                          }
                          className={`flex-1 rounded-xl border px-4 py-2 text-sm outline-none transition bg-white dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500 ${
                            errors.description && idx === 0
                              ? "border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-500/20"
                              : "border-gray-300 dark:border-zinc-800 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-500/20"
                          }`}
                        />
                        {(descriptionItems.length > 1 || item.trim() !== "") && (
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveListItem("description", descriptionItems, setDescriptionItems, idx)
                            }
                            className="p-2 text-gray-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-rose-400 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                            title="Remove point"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleAddListItem("description", descriptionItems, setDescriptionItems, descriptionRefs)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Point
                    </button>
                    <p className="text-xs text-gray-400 dark:text-zinc-500 hidden sm:block">
                      Press Enter to add next item
                    </p>
                  </div>
                </>
              )}

              {errors.description && (
                <div className="flex items-center gap-1 text-red-500 dark:text-red-400 text-xs mt-0.5">
                  <AlertCircle size={14} />
                  <span>{errors.description}</span>
                </div>
              )}
            </div>

            {/* Numbered Requirements */}
            <div className="flex flex-col gap-2 w-full">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-zinc-300">
                  Requirements <span className="text-red-500 ml-0.5">*</span>
                </label>
                <span className="text-xs text-gray-400 dark:text-zinc-500">
                  Auto-numbered list
                </span>
              </div>

              <div className="space-y-2.5">
                {requirementItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <span className="w-6 text-sm font-semibold text-gray-500 dark:text-zinc-400 text-right flex-shrink-0 select-none">
                      {idx + 1}.
                    </span>
                    <input
                      ref={(el) => (requirementRefs.current[idx] = el)}
                      type="text"
                      value={item}
                      onChange={(e) =>
                        handleListItemChange("requirements", requirementItems, setRequirementItems, idx, e.target.value)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddListItem("requirements", requirementItems, setRequirementItems, requirementRefs, idx + 1);
                        }
                      }}
                      placeholder={
                        idx === 0
                          ? "e.g., 2+ years of experience with React and TypeScript"
                          : "Add another requirement..."
                      }
                      className={`flex-1 rounded-xl border px-4 py-2 text-sm outline-none transition bg-white dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500 ${
                        errors.requirements && idx === 0
                          ? "border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-500/20"
                          : "border-gray-300 dark:border-zinc-800 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-500/20"
                      }`}
                    />
                    {(requirementItems.length > 1 || item.trim() !== "") && (
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveListItem("requirements", requirementItems, setRequirementItems, idx)
                        }
                        className="p-2 text-gray-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-rose-400 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                        title="Remove requirement"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() =>
                    handleAddListItem("requirements", requirementItems, setRequirementItems, requirementRefs)
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Requirement
                </button>
                <p className="text-xs text-gray-400 dark:text-zinc-500 hidden sm:block">
                  Press Enter to add next item
                </p>
              </div>

              {errors.requirements && (
                <div className="flex items-center gap-1 text-red-500 dark:text-red-400 text-xs mt-0.5">
                  <AlertCircle size={14} />
                  <span>{errors.requirements}</span>
                </div>
              )}
            </div>

            {/* Salary Range / CTC */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-zinc-300">
                  {formData.salaryType === "lpa" ? "Annual CTC (LPA)" : "Salary Range (INR ₹ / month)"} <span className="text-red-500">*</span>
                </label>
                <div className="inline-flex items-center rounded-lg bg-gray-100 dark:bg-zinc-800 p-0.5 border border-gray-200 dark:border-zinc-700">
                  <button
                    type="button"
                    onClick={() => handleInputChange("salaryType", "month")}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      formData.salaryType !== "lpa"
                        ? "bg-white dark:bg-zinc-900 text-gray-900 dark:text-white shadow-2xs"
                        : "text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    Per Month
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange("salaryType", "lpa")}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      formData.salaryType === "lpa"
                        ? "bg-white dark:bg-zinc-900 text-gray-900 dark:text-white shadow-2xs"
                        : "text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    LPA
                  </button>
                </div>
              </div>
              {formData.salaryType === "lpa" ? (
                <div className="relative">
                  <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500 w-4 h-4" />
                  <input
                    type="number"
                    step="any"
                    min="0"
                    placeholder="e.g., 8, 16, 20"
                    value={formData.salaryMin}
                    onChange={(e) => handleInputChange("salaryMin", e.target.value)}
                    className="w-full pl-10 pr-14 py-3 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-400 transition-all outline-none text-sm"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 dark:text-zinc-500 select-none">
                    LPA
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500 w-4 h-4" />
                    <input
                      type="number"
                      step="1"
                      min="0"
                      placeholder="Min salary (₹)"
                      value={formData.salaryMin}
                      onChange={(e) => handleInputChange("salaryMin", e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-400 transition-all outline-none text-sm"
                    />
                  </div>
                  <div className="relative">
                    <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500 w-4 h-4" />
                    <input
                      type="number"
                      step="1"
                      min="0"
                      placeholder="Max salary (₹)"
                      value={formData.salaryMax}
                      onChange={(e) => handleInputChange("salaryMax", e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl text-gray-900 dark:text-zinc-100 placeholder:text-gray-400 dark:placeholder:text-zinc-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-400 transition-all outline-none text-sm"
                    />
                  </div>
                </div>
              )}
              {errors.salary && (
                <div className="flex items-center gap-2 mt-2 text-sm text-red-600 dark:text-rose-400 bg-red-50 dark:bg-rose-950/40 border border-red-100 dark:border-rose-800/60 px-3 py-2 rounded-lg">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {errors.salary}
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-gray-100 dark:border-zinc-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-6 py-2.5 border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-zinc-300 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors font-semibold text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || !isFormValid()}
                className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-sm hover:shadow-md transition-all flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {jobId ? "Updating..." : "Publishing..."}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {jobId ? "Update Job" : "Publish Job"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default JobPostingForm;