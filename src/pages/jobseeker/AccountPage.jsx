import { useEffect, useState } from "react";
import client from "../../api/Client";
import { Link } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Shield,
  Calendar,
  CheckCircle,
  AlertCircle,
  X,
  RefreshCw,
  Eye,
  EyeOff,
  Upload,
  Search,
  FileText,
  Award,
  Briefcase,
  Trash2,
  Clock,
  Building,
  MapPin,
  DollarSign,
  ChevronRight,
  TrendingUp,
  BarChart3
} from "lucide-react";

export default function AccountPage() {
  const [profile, setProfile] = useState(null);
  const [updateData, setUpdateData] = useState({
    fullName: "",
    email: "",
    currentPassword: "",
    newPassword: ""
  });
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applicationStats, setApplicationStats] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    interview: 0,
    avgSalary: 0,
    successRate: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Function to add toast
  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 5000);
  };

  // Remove toast manually
  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // Fetch profile on mount
  const fetchProfile = async () => {
    try {
      const res = await client.get("/api/users/me");
      setProfile(res.data);
      setUpdateData({
        fullName: res.data.fullName,
        email: res.data.email,
        currentPassword: "",
        newPassword: ""
      });
    } catch (error) {
      addToast("Failed to load profile", "error");
    }
  };

  // Fetch applications
  const fetchApplications = async () => {
    try {
      const res = await client.get("/api/applications/me");
      const data = res.data || [];
      setApplications(data);
      
      // Calculate application statistics
      const stats = {
        total: data.length,
        pending: data.filter(app => app.status === "Pending").length,
        accepted: data.filter(app => app.status === "Approved").length,
        rejected: data.filter(app => app.status === "Rejected").length,
        interview: data.filter(app => app.status === "INTERVIEW_SCHEDULED").length,
        avgSalary: 0,
        successRate: 0
      };
      console.log("Applications approved:", stats.accepted);
      // Calculate success rate
      if (stats.total > 0) {
        stats.successRate = Math.round((stats.accepted / stats.total) * 100);
      }
      
      setApplicationStats(stats);
    } catch (error) {
      console.error("Failed to fetch applications:", error);
    }
  };

  // Fetch jobs for better job title display
  const fetchJobs = async () => {
    try {
      const res = await client.get("/api/jobs");
      setJobs(res.data || []);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    }
  };

  // Get job details by ID
  const getJobDetails = (jobId) => {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return null;
    
    return {
      title: job.title || "Job Position",
      company: job.company?.name || "Company",
      location: job.location || "Location not specified",
      salary: job.salary || 0,
      type: job.type || "Full-time",
      postedAt: job.createdAt || new Date().toISOString()
    };
  };

  // Enhanced application data with job details
  const enhancedApplications = applications.map(app => {
    const jobDetails = getJobDetails(app.jobId);
    return {
      ...app,
      job: jobDetails || {
        title: "Loading job details...",
        company: "Company",
        location: "N/A",
        salary: 0,
        type: "N/A"
      }
    };
  });

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        await Promise.all([
          fetchProfile(),
          fetchApplications(),
          fetchJobs()
        ]);
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);

  // Auto-fill newPassword when currentPassword is entered
  useEffect(() => {
    if (updateData.currentPassword && !updateData.newPassword) {
      setUpdateData(prev => ({
        ...prev,
        newPassword: prev.currentPassword
      }));
    }
  }, [updateData.currentPassword, updateData.newPassword]);

  // Update profile
  const handleUpdate = () => {
    if (!updateData.currentPassword) {
      addToast("Current password is required for security", "error");
      return;
    }

    setIsUpdating(true);
    const payload = {
      fullName: updateData.fullName,
      email: updateData.email,
      currentPassword: updateData.currentPassword,
      newPassword: updateData.newPassword || updateData.currentPassword
    };

    client.put("/api/users/me", payload)
      .then(res => {
        setProfile(res.data);
        addToast("Profile updated successfully", "success");
        setUpdateData(prev => ({ ...prev, currentPassword: "", newPassword: "" }));
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setIsUpdating(false);
      })
      .catch(err => {
        const msg = err.response?.data?.message || "Failed to update profile";
        addToast(msg, "error");
        setIsUpdating(false);
      });
  };

  // Delete account
  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete your account? All your data including applications and saved jobs will be permanently removed.")) {
      setIsLoading(true);
      client.delete("/api/users/me")
        .then(() => {
          localStorage.removeItem("auth");
          window.location.href = "/login";
        })
        .catch(() => {
          addToast("Failed to delete account", "error");
          setIsLoading(false);
        });
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format time ago
  const getTimeAgo = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  // Format salary
  const formatSalary = (salary) => {
    if (!salary || salary === 0) return "Not specified";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(salary);
  };

  // Get status badge styling
  const getStatusBadge = (status) => {
    const statusConfig = {
      PENDING: {
        icon: <Clock className="w-3 h-3" />,
        bg: "bg-amber-50",
        text: "text-amber-700",
        border: "border-amber-200",
        label: "Pending"
      },
      ACCEPTED: {
        icon: <CheckCircle className="w-3 h-3" />,
        bg: "bg-emerald-50",
        text: "text-emerald-700",
        border: "border-emerald-200",
        label: "Accepted"
      },
      REJECTED: {
        icon: <AlertCircle className="w-3 h-3" />,
        bg: "bg-red-50",
        text: "text-red-700",
        border: "border-red-200",
        label: "Rejected"
      },
      INTERVIEW_SCHEDULED: {
        icon: <User className="w-3 h-3" />,
        bg: "bg-blue-50",
        text: "text-blue-700",
        border: "border-blue-200",
        label: "Interview"
      },
      WITHDRAWN: {
        icon: <X className="w-3 h-3" />,
        bg: "bg-gray-50",
        text: "text-gray-700",
        border: "border-gray-200",
        label: "Withdrawn"
      }
    };
    
    return statusConfig[status] || {
      icon: <FileText className="w-3 h-3" />,
      bg: "bg-gray-50",
      text: "text-gray-700",
      border: "border-gray-200",
      label: status
    };
  };

  // Get recent applications (last 3)
  const recentApplications = enhancedApplications.slice(0, 3);

  // Calculate additional stats
  const totalJobsAvailable = jobs.length;
  const avgJobSalary = jobs.length > 0 
    ? Math.round(jobs.reduce((sum, job) => sum + (job.salary || 0), 0) / jobs.length)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[100vw] mx-auto">
        {/* Toast Notifications */}
        <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm w-full">
          {toasts.map(toast => (
            <div
              key={toast.id}
              className={`rounded-lg shadow-lg p-4 flex items-start justify-between transform transition-all duration-300 ${
                toast.type === "success" 
                  ? "bg-emerald-50 border border-emerald-200" 
                  : "bg-red-50 border border-red-200"
              }`}
              style={{
                animation: "slideIn 0.3s ease"
              }}
            >
              <div className="flex items-start">
                <div className={`shrink-0 mr-3 ${toast.type === "success" ? "text-emerald-500" : "text-red-500"}`}>
                  {toast.type === "success" ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                </div>
                <div>
                  <p className={`text-sm font-medium ${toast.type === "success" ? "text-emerald-800" : "text-red-800"}`}>
                    {toast.type === "success" ? "Success" : "Error"}
                  </p>
                  <p className={`text-sm ${toast.type === "success" ? "text-emerald-700" : "text-red-700"}`}>
                    {toast.message}
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="shrink-0 ml-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Account Dashboard</h1>
                <p className="text-gray-600 mt-1">Manage your profile, applications, and job search</p>
              </div>
              
              {profile && (
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 bg-sky-50 border border-sky-100 rounded-lg">
                    <p className="text-xs text-gray-600">Account Type</p>
                    <p className="text-sm font-medium text-sky-700">Job Seeker</p>
                  </div>
                  <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-lg">
                    <p className="text-xs text-gray-600">Status</p>
                    <p className="text-sm font-medium text-emerald-700">Active</p>
                  </div>
                  {applicationStats.total > 0 && (
                    <div className="px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-lg">
                      <p className="text-xs text-gray-600">Applications</p>
                      <p className="text-sm font-medium text-blue-700">{applicationStats.total}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto p-4 lg:p-6">
          {/* Loading State */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="relative w-16 h-16 mx-auto mb-6">
                  <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-sky-500 border-t-transparent animate-spin"></div>
                  <User className="absolute inset-0 m-auto w-8 h-8 text-sky-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Loading Dashboard</h3>
                <p className="text-gray-600">Fetching your account information and job data...</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Profile & Settings */}
              <div className="lg:col-span-2 space-y-6">
                {/* Profile Information */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-sky-50 rounded-lg">
                      <User className="w-5 h-5 text-sky-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">Profile Information</h2>
                      <p className="text-sm text-gray-600">Your personal details</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                          <p className="text-gray-900">{profile?.fullName || 'Not set'}</p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <p className="text-gray-900">{profile?.email || 'Not set'}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Member Since</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <p className="text-gray-900">{formatDate(profile?.createdAt) || 'N/A'}</p>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Last Updated</label>
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                          <p className="text-gray-900">Today</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Update Form */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-sky-50 rounded-lg">
                      <Shield className="w-5 h-5 text-sky-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">Update Profile</h2>
                      <p className="text-sm text-gray-600">Change your account details</p>
                    </div>
                  </div>

                  <form onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}>
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                          <input
                            type="text"
                            value={updateData.fullName}
                            onChange={e => setUpdateData({ ...updateData, fullName: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors disabled:bg-gray-50"
                            placeholder="Enter your full name"
                            disabled={isUpdating}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                          <input
                            type="email"
                            value={updateData.email}
                            onChange={e => setUpdateData({ ...updateData, email: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors disabled:bg-gray-50"
                            placeholder="Enter your email"
                            disabled={isUpdating}
                          />
                        </div>
                      </div>

                      <div>
                        <h3 className="text-base font-medium text-gray-900 mb-4">Password Security</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                            <div className="relative">
                              <input
                                type={showCurrentPassword ? "text" : "password"}
                                placeholder="Enter current password"
                                value={updateData.currentPassword}
                                onChange={e => setUpdateData({ ...updateData, currentPassword: e.target.value })}
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 pr-10 disabled:bg-gray-50"
                                disabled={isUpdating}
                                required
                              />
                              <button
                                type="button"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                              >
                                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">Required for security verification</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                            <div className="relative">
                              <input
                                type={showNewPassword ? "text" : "password"}
                                placeholder="Enter new password"
                                value={updateData.newPassword}
                                onChange={e => setUpdateData({ ...updateData, newPassword: e.target.value })}
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 pr-10 disabled:bg-gray-50"
                                disabled={isUpdating}
                              />
                              <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                              >
                                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">Leave blank to keep current password</p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-200">
                        <button
                          type="submit"
                          disabled={isUpdating || !updateData.currentPassword}
                          className="bg-sky-600 hover:bg-sky-700 text-white font-medium py-2.5 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {isUpdating ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Updating...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4" />
                              Save Changes
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Column - Quick Actions & Stats */}
              <div className="space-y-6">
                {/* Job Market Stats */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-gray-900">Job Market</h3>
                    <Link 
                      to="/jobs"
                      className="text-sky-600 hover:text-sky-700 text-sm font-medium flex items-center gap-1"
                    >
                      Explore
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-sky-50 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-600">Jobs Available</p>
                            <p className="text-xl font-bold text-gray-900">{totalJobsAvailable}</p>
                          </div>
                          <Briefcase className="w-5 h-5 text-sky-600" />
                        </div>
                      </div>
                      
                      {/* <div className="bg-emerald-50 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-600">Avg. Salary</p>
                            <p className="text-xl font-bold text-gray-900">{formatSalary(avgJobSalary)}</p>
                          </div>
                          <DollarSign className="w-5 h-5 text-emerald-600" />
                        </div>
                      </div> */}
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-gray-900">Application Success Rate</p>
                        <p className="text-sm font-medium text-emerald-600">{applicationStats.successRate}%</p>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 transition-all duration-500"
                          style={{ width: `${applicationStats.successRate}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        {applicationStats.accepted} accepted out of {applicationStats.total} applications
                      </p>
                    </div>
                  </div>
                </div>

                {/* Application Stats */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-gray-900">My Applications</h3>
                    <Link 
                      to="/applications"
                      className="text-sky-600 hover:text-sky-700 text-sm font-medium flex items-center gap-1"
                    >
                      View All
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-center p-2">
                        <div className={`inline-flex items-center px-3 py-2 rounded-lg w-full justify-center ${
                          getStatusBadge("PENDING").bg
                        } ${getStatusBadge("PENDING").border}`}>
                          {getStatusBadge("PENDING").icon}
                          <span className={`ml-2 font-semibold ${getStatusBadge("PENDING").text}`}>
                            {applicationStats.pending}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Pending</p>
                      </div>
                      
                      <div className="text-center p-2">
                        <div className={`inline-flex items-center px-3 py-2 rounded-lg w-full justify-center ${
                          getStatusBadge("INTERVIEW_SCHEDULED").bg
                        } ${getStatusBadge("INTERVIEW_SCHEDULED").border}`}>
                          {getStatusBadge("INTERVIEW_SCHEDULED").icon}
                          <span className={`ml-2 font-semibold ${getStatusBadge("INTERVIEW_SCHEDULED").text}`}>
                            {applicationStats.interview}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Interview</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-center p-2">
                        <div className={`inline-flex items-center px-3 py-2 rounded-lg w-full justify-center ${
                          getStatusBadge("ACCEPTED").bg
                        } ${getStatusBadge("ACCEPTED").border}`}>
                          {getStatusBadge("ACCEPTED").icon}
                          <span className={`ml-2 font-semibold ${getStatusBadge("ACCEPTED").text}`}>
                            {applicationStats.accepted}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Accepted</p>
                      </div>
                      
                      <div className="text-center p-2">
                        <div className={`inline-flex items-center px-3 py-2 rounded-lg w-full justify-center ${
                          getStatusBadge("REJECTED").bg
                        } ${getStatusBadge("REJECTED").border}`}>
                          {getStatusBadge("REJECTED").icon}
                          <span className={`ml-2 font-semibold ${getStatusBadge("REJECTED").text}`}>
                            {applicationStats.rejected}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Rejected</p>
                      </div>
                    </div>
                  </div>

                  {/* Recent Applications */}
                  {recentApplications.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h4 className="text-sm font-medium text-gray-900 mb-3">Recent Applications</h4>
                      <div className="space-y-3">
                        {recentApplications.map((app) => {
                          const badge = getStatusBadge(app.status);
                          return (
                            <div key={app.id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                              <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {app.job.title}
                                  </p>
                                  <div className="flex items-center gap-3 mt-1">
                                    <div className="flex items-center gap-1">
                                      <Building className="w-3 h-3 text-gray-400" />
                                      <p className="text-xs text-gray-600">{app.job.company}</p>
                                    </div>
                                    {app.job.salary > 0 && (
                                      <div className="flex items-center gap-1">
                                        <DollarSign className="w-3 h-3 text-gray-400" />
                                        <p className="text-xs text-gray-600">{formatSalary(app.job.salary)}</p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div className={`px-2 py-1 rounded text-xs font-medium ${badge.bg} ${badge.text}`}>
                                  {badge.label}
                                </div>
                              </div>
                              <p className="text-xs text-gray-500 mt-2">
                                Applied {getTimeAgo(app.createdAt)}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                
                {/* Danger Zone */}
                <div className="bg-white rounded-xl border border-red-100 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-red-50 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-red-700">Danger Zone</h3>
                      <p className="text-sm text-gray-600">Irreversible actions</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <p className="text-sm text-gray-600">
                      Deleting your account will remove all your data including applications, saved jobs, and profile information.
                    </p>
                    <button
                      onClick={handleDelete}
                      disabled={isLoading || isUpdating}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-sm text-gray-600">
                <p>Keep your profile updated for better job recommendations and opportunities.</p>
                {totalJobsAvailable > 0 && (
                  <p className="text-xs text-sky-600 mt-1">
                    {totalJobsAvailable} jobs available • {formatSalary(avgJobSalary)} avg. salary
                  </p>
                )}
              </div>
              <p className="text-xs text-gray-500">
                Last updated: {new Date().toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Add global styles */}
      <style>
        {`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateX(100px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `}
      </style>
    </div>
  );
}