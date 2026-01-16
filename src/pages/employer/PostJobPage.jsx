import { useState, useEffect } from "react";
import client from "../../api/Client";
import {
  Briefcase,
  MapPin,
  Mail,
  Tag,
  FileText,
  Clock,
  Eye,
  EyeOff,
  Send,
  Building,
  AlertCircle,
  CheckCircle2,
  Info,
  Users,
  Calendar,
  FileCode,
  Shield,
  UserCheck,
  AlertTriangle,
  Lock
} from "lucide-react";

export default function PostJobPage() {
  const [job, setJob] = useState({
    title: "",
    description: "",
    location: "",
    employmentType: "FULL_TIME",
    companyEmail: "",
    tags: "",
    active: false,
    postedAt: new Date().toISOString(),
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [employerStatus, setEmployerStatus] = useState("loading"); // loading, approved, pending
  const [isAccountApproved, setIsAccountApproved] = useState(false);
  const [userData, setUserData] = useState(null);

  // Fetch user data on component mount to check employerApproved status
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Assuming you have an endpoint to get current user data
        const response = await client.get("/api/users/me");
        const user = response.data;
        setUserData(user);
        
        // Check if user is employer and approved
        const isEmployer = user.role === "EMPLOYER" || user.role === "employer";
        const isApproved = user.employerApproved === true;
        
        if (isEmployer && isApproved) {
          setEmployerStatus("approved");
          setIsAccountApproved(true);
        } else if (isEmployer && !isApproved) {
          setEmployerStatus("pending");
          setIsAccountApproved(false);
        } else {
          // Not an employer
          setEmployerStatus("not_employer");
          setIsAccountApproved(false);
        }
      } catch (err) {
        console.error("Failed to fetch user data:", err);
        setEmployerStatus("error");
        setIsAccountApproved(false);
      }
    };
    
    fetchUserData();
  }, []);

  const handleChange = (e) => {
    setJob({ ...job, [e.target.name]: e.target.value });
    // Clear messages when user starts typing
    if (error) setError(null);
    if (success) setSuccess(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if account is approved before submitting
    if (!isAccountApproved) {
      setError("Your employer account is not approved. Please contact an administrator.");
      return;
    }
    
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    
    try {
      const res = await client.post("/api/jobs", job);
      setSuccess("Job posted successfully!");
      
      // Reset form
      setJob({
        title: "",
        description: "",
        location: "",
        employmentType: "FULL_TIME",
        companyEmail: "",
        tags: "",
        active: false,
        postedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to post job. Please check all fields and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const employmentTypes = [
    { 
      value: "FULL_TIME", 
      label: "Full Time",
      icon: <Briefcase className="w-4 h-4" />,
      description: "Standard 40+ hours per week"
    },
    { 
      value: "PART_TIME", 
      label: "Part Time",
      icon: <Clock className="w-4 h-4" />,
      description: "Less than 40 hours per week"
    },
    { 
      value: "CONTRACT", 
      label: "Contract",
      icon: <FileCode className="w-4 h-4" />,
      description: "Fixed-term project based"
    }
  ];

  // Find the selected employment type for display
  const selectedType = employmentTypes.find(type => type.value === job.employmentType);

  // Get status message based on employer status
  const getStatusMessage = () => {
    switch (employerStatus) {
      case "approved":
        return {
          title: "Account Approved",
          message: "Your employer account is approved and you can post jobs.",
          icon: <UserCheck className="w-5 h-5 text-emerald-600" />,
          color: "bg-emerald-50 border-emerald-200",
          textColor: "text-emerald-800",
          badgeText: "Approved Employer"
        };
      case "pending":
        return {
          title: "Account Pending Approval",
          message: "Your employer account is pending admin approval. You cannot post jobs until approved.",
          icon: <Clock className="w-5 h-5 text-amber-600" />,
          color: "bg-amber-50 border-amber-200",
          textColor: "text-amber-800",
          badgeText: "Pending Approval"
        };
      case "not_employer":
        return {
          title: "Not an Employer Account",
          message: "Your account is not registered as an employer. Please apply for employer access first.",
          icon: <AlertTriangle className="w-5 h-5 text-red-600" />,
          color: "bg-red-50 border-red-200",
          textColor: "text-red-800",
          badgeText: "Not an Employer"
        };
      case "error":
        return {
          title: "Unable to Verify Status",
          message: "Could not verify your account status. Please try again or contact support.",
          icon: <AlertCircle className="w-5 h-5 text-gray-600" />,
          color: "bg-gray-50 border-gray-200",
          textColor: "text-gray-800",
          badgeText: "Verification Failed"
        };
      default:
        return {
          title: "Checking Account Status",
          message: "Verifying your employer account permissions...",
          icon: <Clock className="w-5 h-5 text-gray-600" />,
          color: "bg-gray-50 border-gray-200",
          textColor: "text-gray-800",
          badgeText: "Checking..."
        };
    }
  };

  const statusInfo = getStatusMessage();

  // If still loading employer status
  if (employerStatus === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center w-full max-w-[100vw] overflow-x-hidden">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-sky-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Checking account status...</p>
        </div>
      </div>
    );
  }

  // If user is not an employer at all
  if (employerStatus === "not_employer") {
    return (
      <div className="min-h-screen bg-gray-50 w-full max-w-[100vw] overflow-x-hidden">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center max-w-2xl mx-auto mt-8">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Employer Account Required</h1>
            <p className="text-gray-600 mb-6">
              Your current account is not registered as an employer. To post jobs, you need to apply for employer access first.
            </p>
            
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-left">
                <h3 className="font-semibold text-gray-800 mb-2">How to become an employer:</h3>
                <ol className="text-sm text-gray-600 space-y-2 ml-4 list-decimal">
                  <li>Go to your Dashboard</li>
                  <li>Click "Apply to be Employer"</li>
                  <li>Fill out the employer application form</li>
                  <li>Wait for admin approval (24-48 hours)</li>
                  <li>Once approved, return here to post jobs</li>
                </ol>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => window.location.href = "/dashboard"}
                  className="px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => window.location.href = "/support"}
                  className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Contact Support
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 w-full max-w-[100vw] overflow-x-hidden">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 shadow-sm flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-sky-600" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Post a New Job</h1>
                  <p className="text-gray-600 mt-1">Create a professional job listing to attract qualified candidates</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Employer Status Badge */}
              <div className={`px-4 py-2 rounded-lg border ${statusInfo.color}`}>
                <div className="flex items-center gap-2">
                  {statusInfo.icon}
                  <span className={`text-sm font-medium ${statusInfo.textColor}`}>
                    {statusInfo.badgeText}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Employer Status Warning (if not approved) */}
        {!isAccountApproved && employerStatus === "pending" && (
          <div className={`mb-6 p-6 rounded-xl border ${statusInfo.color}`}>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-white border flex items-center justify-center">
                  <Shield className="w-6 h-6 text-gray-600" />
                </div>
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{statusInfo.title}</h3>
                <p className={`mb-4 ${statusInfo.textColor}`}>{statusInfo.message}</p>
                
                <div className="space-y-4">
                  <div className="p-4 bg-white rounded-lg border border-gray-200">
                    <h4 className="font-medium text-gray-800 mb-2">Next Steps:</h4>
                    <ol className="text-sm text-gray-600 space-y-2 ml-4 list-decimal">
                      <li>Your employer application is under review by our admin team</li>
                      <li>Typical approval time is 24-48 hours</li>
                      <li>You will receive an email notification once approved</li>
                      <li>Contact support if you have urgent requirements</li>
                    </ol>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => window.location.href = "/support"}
                      className="px-6 py-2 bg-sky-600 text-white font-medium rounded-lg hover:bg-sky-700 transition-colors"
                    >
                      Contact Support
                    </button>
                    <button
                      onClick={() => window.location.href = "/dashboard"}
                      className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Return to Dashboard
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5" />
              <div>
                <p className="font-medium text-emerald-800">{success}</p>
                <p className="text-sm text-emerald-700 mt-1">
                  {job.active 
                    ? "Your job is now live and visible to candidates!"
                    : "Job saved successfully! Remember to activate it in Manage Jobs to make it visible."}
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Submission Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Form - Disabled if account not approved */}
        <div className="relative">
          {!isAccountApproved && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 rounded-xl flex items-center justify-center">
              <div className="text-center p-8 bg-white border border-gray-200 rounded-xl shadow-lg">
                <Lock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Account Approval Required</h3>
                <p className="text-gray-600 mb-4">
                  You need an approved employer account to post jobs.
                </p>
                <button
                  onClick={() => window.location.href = "/support"}
                  className="px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors"
                >
                  Contact Admin for Approval
                </button>
              </div>
            </div>
          )}
          
          <div className={`grid grid-cols-1 lg:grid-cols-3 gap-8 ${!isAccountApproved ? 'opacity-50' : ''}`}>
            {/* Form Section (2/3 width) */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                {/* Form Header with Account Status */}
                <div className="border-b border-gray-200 pb-6 mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-semibold text-gray-900">Job Information</h2>
                    {isAccountApproved && (
                      <div className="flex items-center gap-2 text-sm text-emerald-600">
                        <UserCheck className="w-4 h-4" />
                        <span className="font-medium">Account Approved</span>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm">Fill in all required details about the position</p>
                </div>

                {/* Job Title */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                      <Briefcase className="w-5 h-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="title"
                      placeholder="Senior Frontend Developer"
                      value={job.title}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                      required
                      disabled={!isAccountApproved}
                    />
                  </div>
                </div>

                {/* Job Description */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Description *
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-3">
                      <FileText className="w-5 h-5 text-gray-400" />
                    </div>
                    <textarea
                      name="description"
                      placeholder="Describe the role, responsibilities, requirements, and benefits..."
                      value={job.description}
                      onChange={handleChange}
                      rows="6"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors resize-none"
                      required
                      disabled={!isAccountApproved}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Minimum 100 characters recommended</p>
                </div>

                {/* Location and Employment Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location *
                    </label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                        <MapPin className="w-5 h-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="location"
                        placeholder="e.g., Remote, New York, London"
                        value={job.location}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                        required
                        disabled={!isAccountApproved}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Employment Type *
                    </label>
                    <div className="relative">
                      <select
                        name="employmentType"
                        value={job.employmentType}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors bg-white appearance-none"
                        required
                        disabled={!isAccountApproved}
                      >
                        {employmentTypes.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                      </div>
                    </div>
                    
                    {/* Selected type preview */}
                    {selectedType && (
                      <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-md bg-gray-100">
                            {selectedType.icon}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-800">{selectedType.label}</p>
                            <p className="text-xs text-gray-600">{selectedType.description}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Company Email and Tags */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Company Email *
                    </label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                        <Mail className="w-5 h-5 text-gray-400" />
                      </div>
                      <input
                        type="email"
                        name="companyEmail"
                        placeholder="careers@company.com"
                        value={job.companyEmail}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                        required
                        disabled={!isAccountApproved}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Skills & Tags
                    </label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                        <Tag className="w-5 h-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="tags"
                        placeholder="react, javascript, senior, remote"
                        value={job.tags}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                        disabled={!isAccountApproved}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Separate tags with commas</p>
                  </div>
                </div>

                {/* Active Job Toggle */}
                <div className={`mb-6 p-4 rounded-lg border ${
                  job.active ? 'border-emerald-200 bg-emerald-50' : 'border-gray-200 bg-gray-50'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className="flex items-center h-5 mt-0.5">
                      <input
                        type="checkbox"
                        name="active"
                        checked={job.active}
                        onChange={(e) => setJob({ ...job, active: e.target.checked })}
                        className="w-4 h-4 text-sky-600 border-gray-300 rounded focus:ring-sky-500"
                        disabled={!isAccountApproved}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700">
                          Make Job Active
                        </label>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          job.active 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {job.active ? 'Visible to Candidates' : 'Hidden from Candidates'}
                        </span>
                      </div>
                      
                      <div className="text-sm text-gray-600">
                        {job.active ? (
                          <div className="flex items-start gap-2">
                            <Eye className="w-4 h-4 text-emerald-600 mt-0.5" />
                            <span>This job will be immediately visible to all job seekers</span>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex items-start gap-2">
                              <EyeOff className="w-4 h-4 text-gray-600 mt-0.5" />
                              <span>This job will not be visible to candidates</span>
                            </div>
                            <div className="ml-6 text-sm text-gray-500">
                              You can activate it later from the Manage Jobs page
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-6 border-t border-gray-200">
                  <button
                    type="submit"
                    disabled={submitting || !isAccountApproved}
                    className="w-full py-3 px-4 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
                  >
                    {submitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Posting Job...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        {isAccountApproved ? 'Post Job Listing' : 'Account Approval Required'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Sidebar Tips & Guidelines (1/3 width) */}
            <div className="space-y-6">
              {/* Account Status Card */}
              <div className={`rounded-xl border p-6 ${statusInfo.color}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-white border flex items-center justify-center">
                    {statusInfo.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Account Status</h3>
                    <p className={`text-sm ${statusInfo.textColor}`}>
                      {employerStatus === "approved" ? "Active" : "Review Required"}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <p className="text-sm text-gray-700">{statusInfo.message}</p>
                  
                  {employerStatus === "approved" ? (
                    <div className="p-3 bg-white rounded-lg border border-gray-200">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <p className="text-sm font-medium text-emerald-800">You can post jobs</p>
                      </div>
                      <p className="text-xs text-gray-600">Your account has full posting privileges</p>
                    </div>
                  ) : (
                    <div className="p-3 bg-white rounded-lg border border-gray-200">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <p className="text-sm font-medium text-amber-800">Account approval required</p>
                      </div>
                      <p className="text-xs text-gray-600">Contact admin support to expedite approval</p>
                      <button
                        onClick={() => window.location.href = "/support"}
                        className="mt-3 w-full py-2 bg-sky-600 text-white text-sm font-medium rounded-lg hover:bg-sky-700 transition-colors"
                      >
                        Request Approval
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Employment Type Guide */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                    <Users className="w-5 h-5 text-sky-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Employment Types</h3>
                </div>
                
                <div className="space-y-4">
                  {employmentTypes.map((type) => (
                    <div 
                      key={type.value}
                      className={`p-3 rounded-lg border ${job.employmentType === type.value ? 'border-sky-200 bg-sky-50' : 'border-gray-200'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-md ${job.employmentType === type.value ? 'bg-sky-100' : 'bg-gray-100'}`}>
                          {type.icon}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{type.label}</p>
                          <p className="text-sm text-gray-600">{type.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips Card */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                    <Info className="w-5 h-5 text-sky-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Tips for Better Results</h3>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-semibold text-sky-600">1</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">Clear Job Title</p>
                      <p className="text-sm text-gray-600">Use specific titles like "Senior React Developer"</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-semibold text-sky-600">2</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">Detailed Description</p>
                      <p className="text-sm text-gray-600">Include responsibilities and requirements</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}