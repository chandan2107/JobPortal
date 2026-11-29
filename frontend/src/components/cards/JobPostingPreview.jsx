import {
  MapPin,
  IndianRupee,
  ArrowLeft,
  Building2,
  Calendar,
  Briefcase,
  Sparkles,
  CheckCircle2,
  Users,
  Info,
} from "lucide-react";
import { CATEGORIES, JOB_TYPES } from "../../utils/data";
import { useAuth } from "../../context/AuthContext";
import moment from "moment";

const JobPostingPreview = ({ formData, setIsPreview }) => {
  const { user } = useAuth();

  const categoryLabel =
    CATEGORIES.find((c) => c.value === formData.category)?.label ||
    formData.category ||
    "General";

  const jobTypeLabel =
    JOB_TYPES.find((j) => j.value === formData.jobType)?.label ||
    formData.jobType ||
    "Full-Time";

  const formatSalary = (min, max) => {
    if (!min && !max) return "Not specified";
    const minVal = min ? Number(min).toLocaleString("en-IN") : "0";
    const maxVal = max ? Number(max).toLocaleString("en-IN") : "0";
    return `₹${minVal} – ₹${maxVal}`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Top Banner & Control Bar */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-xl">
            <Sparkles className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold">Job Posting Preview</h2>
              <span className="text-xs bg-amber-400/20 text-amber-200 border border-amber-300/30 px-2.5 py-0.5 rounded-full font-semibold">
                Preview Mode
              </span>
            </div>
            <p className="text-blue-100 text-xs mt-0.5">
              This is how your job posting will appear to job seekers.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsPreview(false)}
          className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white rounded-xl border border-white/20 backdrop-blur-md font-semibold text-sm transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Edit
        </button>
      </div>

      {/* Main Details Container */}
      <div className="space-y-6">
        {/* Hero Header Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600" />

          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="flex items-start gap-5">
                {user?.companyLogo ? (
                  <img
                    src={user.companyLogo}
                    alt="Company Logo"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-contain border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-2 shadow-sm flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                  </div>
                )}

                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-2">
                    {formData.jobTitle || "Untitled Job"}
                  </h1>

                  <p className="flex items-center text-blue-600 dark:text-blue-400 font-semibold text-sm mb-4">
                    <Building2 className="w-4 h-4 mr-1.5" />
                    {user?.companyName || user?.name || "Your Company"}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {formData.location && (
                      <span className="flex items-center gap-1 text-xs text-gray-600 dark:text-zinc-300 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 px-3 py-1.5 rounded-full font-medium">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 dark:text-zinc-500" />
                        {formData.location}
                      </span>
                    )}

                    <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
                      {jobTypeLabel}
                    </span>

                    <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-gray-50 dark:bg-zinc-950 text-gray-600 dark:text-zinc-300 border border-gray-200 dark:border-zinc-800">
                      {categoryLabel}
                    </span>

                    {formData.vacancies && (
                      <span className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60">
                        <Users className="w-3.5 h-3.5" />
                        {formData.vacancies} {Number(formData.vacancies) === 1 ? "Vacancy" : "Vacancies"}
                      </span>
                    )}

                    <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-zinc-400 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 px-3 py-1.5 rounded-full">
                      <Calendar className="w-3.5 h-3.5 text-gray-400 dark:text-zinc-500" />
                      {moment().format("Do MMM YYYY")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sample Apply Button preview */}
              <div className="sm:flex-shrink-0">
                <button
                  disabled
                  className="w-full sm:w-auto px-7 py-3 bg-blue-600/80 text-white rounded-xl font-semibold shadow-sm cursor-not-allowed opacity-80 flex items-center justify-center gap-2 text-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Apply Now (Preview)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Compensation Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-800/60 flex items-center justify-center flex-shrink-0">
              <IndianRupee className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-0.5">
                Compensation
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                {formData.salaryType === "lpa" ? (
                  <>
                    <span>{formData.salaryMin || "0"}LPA</span>
                    <span
                      className="relative group/ctc inline-flex items-center"
                      title="Actual in-hand salary may vary based on deductions, taxes, and salary structure."
                    >
                      <Info className="w-3 h-3 text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300 cursor-help" />
                      <span className="pointer-events-none opacity-0 group-hover/ctc:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 w-64 px-2.5 py-1.5 rounded-lg bg-gray-900 dark:bg-zinc-800 text-white text-[11px] font-normal leading-snug text-center shadow-lg z-20">
                        Actual in-hand salary may vary based on deductions, taxes, and salary structure.
                      </span>
                    </span>
                  </>
                ) : (
                  <>
                    <span>{formatSalary(formData.salaryMin, formData.salaryMax)}</span>
                    <span className="text-sm font-normal text-gray-500 dark:text-zinc-400">
                      per month
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Job Description */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 p-6 sm:p-8 space-y-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <span className="w-1.5 h-6 bg-blue-600 rounded-full inline-block" />
            About This Role
          </h3>
          {(() => {
            const rawLines = String(formData.description || "")
              .split(/\r?\n/)
              .map((l) => l.trim())
              .filter(Boolean);
            const isNumbered = rawLines.length > 0 && rawLines.every((l) => /^\d+[.)]\s+/.test(l));
            if (!isNumbered) {
              return (
                <div className="text-gray-700 dark:text-zinc-300 leading-relaxed text-sm whitespace-pre-line bg-gray-50/50 dark:bg-zinc-950/60 p-5 rounded-xl border border-gray-200 dark:border-zinc-800">
                  {formData.description || "No description provided."}
                </div>
              );
            }
            return (
              <ol className="space-y-2 bg-gray-50/50 dark:bg-zinc-950/60 p-5 rounded-xl border border-gray-200 dark:border-zinc-800">
                {rawLines.map((line, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-zinc-300 leading-relaxed">
                    <span className="font-semibold text-gray-500 dark:text-zinc-400 w-5 flex-shrink-0 text-right">
                      {idx + 1}.
                    </span>
                    <span>{line.replace(/^\d+[.)]\s+/, "")}</span>
                  </li>
                ))}
              </ol>
            );
          })()}
        </div>

        {/* Requirements */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 p-6 sm:p-8 space-y-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <span className="w-1.5 h-6 bg-blue-600 rounded-full inline-block" />
            What We're Looking For
          </h3>
          {(() => {
            const lines = String(formData.requirements || "")
              .split(/\r?\n/)
              .map((l) => l.replace(/^\s*(?:\d+[.)]\s*|[-•*]\s*)/, "").trim())
              .filter(Boolean);
            if (lines.length === 0) {
              return (
                <div className="text-gray-500 dark:text-zinc-400 text-sm bg-gray-50/50 dark:bg-zinc-950/60 p-5 rounded-xl border border-gray-200 dark:border-zinc-800">
                  No requirements provided.
                </div>
              );
            }
            return (
              <ol className="space-y-2 bg-gray-50/50 dark:bg-zinc-950/60 p-5 rounded-xl border border-gray-200 dark:border-zinc-800">
                {lines.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-zinc-300 leading-relaxed">
                    <span className="font-semibold text-gray-500 dark:text-zinc-400 w-5 flex-shrink-0 text-right">
                      {idx + 1}.
                    </span>
                    <span>{req}</span>
                  </li>
                ))}
              </ol>
            );
          })()}
        </div>

        {/* Bottom Bar */}
        <div className="flex justify-end pt-4">
          <button
            onClick={() => setIsPreview(false)}
            className="px-6 py-2.5 bg-gray-900 dark:bg-zinc-800 hover:bg-gray-800 dark:hover:bg-zinc-700 text-white rounded-xl font-semibold shadow-sm transition-all flex items-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Form
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobPostingPreview;