import { useEffect, useState } from "react";
import { listApplications } from "../../api/applications";
import client from "../../api/Client";
import {
  Clock,
  CheckCircle,
  XCircle,
  Calendar,
  FileText,
  Eye,
  TrendingUp,
  Users,
  Briefcase,
  Building,
  MapPin,
  MessageSquare,
  ExternalLink,
  ChevronRight,
  Award,
  Clock3,
  Filter,
  Download,
  File,
  User,
  Mail,
  Phone,
  Globe,
  X,
  ChevronLeft,
  ChevronRight as RightChevron,
  Send,
} from "lucide-react";

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [jobs, setJobs] = useState({});
  const [cvFiles, setCvFiles] = useState({});
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Fetch applications
        const appsResponse = await listApplications();
        const appsData = appsResponse.data;
        setApplications(appsData);
        setFilteredApplications(appsData);

        // 2. Fetch user profile
        try {
          const userRes = await client.get("/api/users/me");
          setUserProfile(userRes.data);
        } catch (error) {
          console.error("Error fetching user profile:", error);
        }

        // 3. Extract unique job IDs from applications
        const jobIds = [
          ...new Set(appsData.map((app) => app.jobId).filter(Boolean)),
        ];

        // 4. Extract unique CV file IDs from applications
        const cvFileIds = [
          ...new Set(appsData.map((app) => app.cvFileId).filter(Boolean)),
        ];

        // 5. Fetch job details for each unique job ID
        if (jobIds.length > 0) {
          const jobPromises = jobIds.map((jobId) =>
            client
              .get(`/api/jobs/${jobId}`)
              .then((res) => ({ jobId, data: res.data }))
              .catch(() => ({ jobId, data: null }))
          );

          const jobResults = await Promise.all(jobPromises);

          const jobsMap = {};
          jobResults.forEach((result) => {
            if (result.data) {
              jobsMap[result.jobId] = result.data;
            }
          });

          setJobs(jobsMap);
        }

        // 6. Fetch CV file details for each unique CV file ID
        if (cvFileIds.length > 0) {
          const cvPromises = cvFileIds.map((cvFileId) =>
            client
              .get(`/api/cv/file/${cvFileId}`)
              .then((res) => ({ cvFileId, data: res.data }))
              .catch(() => ({ cvFileId, data: null }))
          );

          const cvResults = await Promise.all(cvPromises);

          const cvFilesMap = {};
          cvResults.forEach((result) => {
            if (result.data) {
              cvFilesMap[result.cvFileId] = result.data;
            }
          });

          setCvFiles(cvFilesMap);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Get job details for an application
  const getJobDetails = (application) => {
    const jobId = application.jobId;
    if (!jobId || !jobs[jobId]) {
      return {
        title: "Position Not Found",
        company: "Unknown Company",
        location: "Location not specified",
        companyLogo: null,
      };
    }

    return {
      title: jobs[jobId].title || "Position",
      company: jobs[jobId].company || jobs[jobId].companyEmail || "Company",
      location: jobs[jobId].location || "Location not specified",
      companyLogo: jobs[jobId].companyLogo || null,
      employmentType: jobs[jobId].employmentType,
      tags: jobs[jobId].tags,
      description: jobs[jobId].description,
      postedAt: jobs[jobId].postedAt,
    };
  };

  // Get CV file details for an application
  const getCvFileDetails = (application) => {
    const cvFileId = application.cvFileId;
    if (!cvFileId || !cvFiles[cvFileId]) {
      return {
        name: "CV Not Found",
        fileUrl: null,
        uploadedAt: null,
        fileSize: null,
        fileType: null,
      };
    }

    return {
      name: cvFiles[cvFileId].filename || "CV File",
      fileUrl: cvFiles[cvFileId].fileUrl || cvFiles[cvFileId].url,
      uploadedAt: cvFiles[cvFileId].uploadedAt || cvFiles[cvFileId].createdAt,
      fileSize: cvFiles[cvFileId].fileSize,
      fileType: cvFiles[cvFileId].fileType,
    };
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return "Unknown size";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  };

  // Format date for display
  const formatDateTime = (dateString) => {
    if (!dateString) return "Unknown date";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
  };

  // Handle CV file download
  const handleDownloadCV = (cvFileDetails) => {
    if (cvFileDetails.fileUrl) {
      window.open(cvFileDetails.fileUrl, "_blank");
    } else {
      alert("CV file URL not available");
    }
  };

  // Handle opening modal
  const handleViewDetails = (application) => {
    setSelectedApplication(application);
    setShowModal(true);
  };

  // Handle closing modal
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedApplication(null);
  };

  const getStatusConfig = (status) => {
    // Map backend status to frontend display
    const statusMap = {
      SUBMITTED: "submitted",
      REVIEWED: "reviewed",
      REJECTED: "rejected",
      APPROVED: "approved",
      ACCEPTED: "approved",
      PENDING: "pending",
    };

    const normalizedStatus = statusMap[status] || status.toLowerCase();

    const configs = {
      submitted: {
        icon: <Send size={16} />,
        label: "Submitted",
        bgColor: "bg-blue-50",
        textColor: "text-blue-800",
        borderColor: "border-blue-200",
        accentColor: "text-blue-600",
        description: "Application submitted successfully",
      },
      pending: {
        icon: <Clock3 size={16} />,
        label: "Pending",
        bgColor: "bg-yellow-50",
        textColor: "text-yellow-800",
        borderColor: "border-yellow-200",
        accentColor: "text-yellow-600",
        description: "Application is under review",
      },
      reviewed: {
        icon: <Eye size={16} />,
        label: "Reviewed",
        bgColor: "bg-indigo-50",
        textColor: "text-indigo-800",
        borderColor: "border-indigo-200",
        accentColor: "text-indigo-600",
        description: "Application has been viewed by employer",
      },
      approved: {
        icon: <CheckCircle size={16} />,
        label: "Approved",
        bgColor: "bg-emerald-50",
        textColor: "text-emerald-800",
        borderColor: "border-emerald-200",
        accentColor: "text-emerald-600",
        description: "Congratulations! Application approved",
      },
      rejected: {
        icon: <XCircle size={16} />,
        label: "Rejected",
        bgColor: "bg-red-50",
        textColor: "text-red-800",
        borderColor: "border-red-200",
        accentColor: "text-red-600",
        description: "Application not selected",
      },
    };

    return configs[normalizedStatus] || configs.submitted;
  };

  // Get display status for filter buttons
  const getDisplayStatus = (status) => {
    const statusMap = {
      SUBMITTED: "Submitted",
      REVIEWED: "Reviewed",
      REJECTED: "Rejected",
      APPROVED: "Approved",
      ACCEPTED: "Accepted",
      PENDING: "Pending",
    };
    return statusMap[status] || status.toLowerCase();
  };

  const getApplicationStats = () => {
    const stats = {
      submitted: applications.filter(
        (app) => app.status === "SUBMITTED" || app.status === "Submitted"
      ).length,
      pending: applications.filter(
        (app) => app.status === "PENDING" || app.status === "Pending"
      ).length,
      reviewed: applications.filter(
        (app) => app.status === "REVIEWED" || app.status === "Reviewed"
      ).length,
      approved: applications.filter(
        (app) =>
          app.status === "APPROVED" ||
          app.status === "ACCEPTED" ||
          app.status === "Approved" ||
          app.status === "accepted"
      ).length,
      rejected: applications.filter(
        (app) => app.status === "REJECTED" || app.status === "Rejected"
      ).length,
      total: applications.length,
    };
    return stats;
  };

  useEffect(() => {
    let filtered = applications;

    if (selectedStatus !== "all") {
      if (selectedStatus === "approved") {
        // Handle both APPROVED and ACCEPTED
        filtered = filtered.filter(
          (app) =>
            app.status === "APPROVED" ||
            app.status === "ACCEPTED" ||
            app.status === "approved" ||
            app.status === "accepted"
        );
      } else {
        filtered = filtered.filter(
          (app) => app.status.toUpperCase() === selectedStatus.toUpperCase()
        );
      }
    }

    filtered = [...filtered].sort((a, b) => {
      if (sortBy === "newest") {
        return (
          new Date(b.appliedAt || b.createdAt) -
          new Date(a.appliedAt || a.createdAt)
        );
      } else if (sortBy === "oldest") {
        return (
          new Date(a.appliedAt || a.createdAt) -
          new Date(b.appliedAt || b.createdAt)
        );
      }
      return 0;
    });

    setFilteredApplications(filtered);
  }, [selectedStatus, applications, sortBy]);

  // Modal Component
  const ApplicationModal = () => {
    if (!selectedApplication) return null;

    const config = getStatusConfig(selectedApplication.status);
    const jobDetails = getJobDetails(selectedApplication);
    const cvFileDetails = getCvFileDetails(selectedApplication);
    const appliedDate =
      selectedApplication.appliedAt || selectedApplication.createdAt;

    // Determine progress percentage based on status
    const getProgressPercentage = () => {
      const status = selectedApplication.status.toUpperCase();
      switch (status) {
        case "SUBMITTED":
        case "PENDING":
          return 30;
        case "REVIEWED":
          return 60;
        case "APPROVED":
        case "ACCEPTED":
          return 90;
        case "REJECTED":
          return 100;
        default:
          return 30;
      }
    };

    // Get timeline steps based on status
    const getTimelineSteps = () => {
      const status = selectedApplication.status.toUpperCase();
      const steps = [
        {
          title: "Submitted",
          description: "Application submitted",
          date: formatDate(appliedDate),
          icon: <Send size={16} />,
          completed: true,
          active: false,
        },
        {
          title: "Under Review",
          description: "Application being reviewed",
          date:
            status === "PENDING" || status === "SUBMITTED"
              ? "In progress"
              : "Completed",
          icon: <Eye size={16} />,
          completed: status !== "SUBMITTED" && status !== "PENDING",
          active: status === "PENDING" || status === "SUBMITTED",
        },
        {
          title: "Decision",
          description: "Final decision",
          date:
            status === "APPROVED" ||
            status === "ACCEPTED" ||
            status === "REJECTED"
              ? "Completed"
              : "Pending",
          icon:
            status === "APPROVED" || status === "ACCEPTED" ? (
              <CheckCircle size={16} />
            ) : status === "REJECTED" ? (
              <XCircle size={16} />
            ) : (
              <Clock size={16} />
            ),
          completed:
            status === "APPROVED" ||
            status === "ACCEPTED" ||
            status === "REJECTED",
          active: status === "REVIEWED",
        },
      ];
      return steps;
    };

    const timelineSteps = getTimelineSteps();
    const progressPercentage = getProgressPercentage();

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                Application Details
              </h2>
              <p className="text-gray-600 mt-1">
                Review your application information
              </p>
            </div>
            <button
              onClick={handleCloseModal}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={24} className="text-gray-500" />
            </button>
          </div>

          {/* Modal Content - Scrollable */}
          <div className="overflow-y-auto flex-1 p-6">
            {/* Job Information */}
            <div className="mb-8">
              <div className="flex items-start gap-4 mb-6">
                {jobDetails.companyLogo ? (
                  <img
                    src={jobDetails.companyLogo}
                    alt={jobDetails.company}
                    className="w-16 h-16 rounded-xl object-cover border-2 border-gray-100"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center">
                    <Building size={28} className="text-sky-600" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">
                    {jobDetails.title}
                  </h3>
                  <div className="flex items-center flex-wrap gap-4 text-gray-600">
                    <span className="flex items-center gap-1.5">
                      <Building size={14} />
                      {jobDetails.company}
                    </span>
                    {jobDetails.location && (
                      <span className="flex items-center gap-1.5">
                        <MapPin size={14} />
                        {jobDetails.location}
                      </span>
                    )}
                  </div>
                </div>
                <div
                  className={`px-4 py-2 rounded-lg ${config.bgColor} ${config.textColor} border ${config.borderColor}`}
                >
                  <span className="flex items-center gap-2 font-medium">
                    {config.icon}
                    {config.label}
                  </span>
                </div>
              </div>

              {/* Job Description */}
              {jobDetails.description && (
                <div className="mb-6">
                  <h4 className="text-lg font-medium text-gray-900 mb-3">
                    Job Description
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    {jobDetails.description}
                  </p>
                </div>
              )}
            </div>

            {/* Application Progress */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-medium text-gray-900">
                  Application Progress
                </h4>
                <span className="text-sm font-medium text-sky-600">
                  {progressPercentage}% complete
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-8">
                <div
                  className="h-full bg-sky-600 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>

              {/* Timeline Steps */}
              <div className="space-y-6">
                {timelineSteps.map((step, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        step.completed
                          ? "bg-sky-100"
                          : step.active
                          ? "bg-sky-50"
                          : "bg-gray-100"
                      }`}
                    >
                      <div
                        className={`${
                          step.completed
                            ? "text-sky-600"
                            : step.active
                            ? "text-sky-500"
                            : "text-gray-400"
                        }`}
                      >
                        {step.icon}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p
                            className={`font-medium ${
                              step.completed
                                ? "text-gray-900"
                                : step.active
                                ? "text-sky-600"
                                : "text-gray-500"
                            }`}
                          >
                            {step.title}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {step.description}
                          </p>
                        </div>
                        <span className="text-sm text-gray-500">
                          {step.date}
                        </span>
                      </div>
                      {index < timelineSteps.length - 1 && (
                        <div
                          className={`h-6 w-0.5 ml-4 mt-2 ${
                            step.completed ? "bg-sky-200" : "bg-gray-200"
                          }`}
                        ></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CV Information */}
            <div className="mb-8">
              <h4 className="text-lg font-medium text-gray-900 mb-4">
                Submitted CV
              </h4>
              <div className="bg-gray-50 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center">
                      <FileText size={20} className="text-sky-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {cvFileDetails.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        CV file submitted with application
                      </p>
                    </div>
                  </div>
                  {cvFileDetails.fileUrl && (
                    <button
                      onClick={() => handleDownloadCV(cvFileDetails)}
                      className="px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors flex items-center gap-2"
                    >
                      <Download size={16} />
                      Download
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-500 mb-1">File Type</p>
                    <p className="font-medium text-gray-900">
                      {cvFileDetails.fileType || "PDF"}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-500 mb-1">File Size</p>
                    <p className="font-medium text-gray-900">
                      {formatFileSize(cvFileDetails.fileSize)}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-500 mb-1">Uploaded On</p>
                    <p className="font-medium text-gray-900">
                      {cvFileDetails.uploadedAt
                        ? formatDateTime(cvFileDetails.uploadedAt)
                        : "Unknown"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            {userProfile && (
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">
                  Your Contact Information
                </h4>
                <div className="bg-sky-50 rounded-xl p-5 border border-sky-100">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {userProfile.name && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Full Name</p>
                        <p className="font-medium text-gray-900">
                          {userProfile.name}
                        </p>
                      </div>
                    )}

                    {userProfile.email && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Email Address
                        </p>
                        <p className="font-medium text-gray-900">
                          {userProfile.email}
                        </p>
                      </div>
                    )}

                    {userProfile.phone && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Phone Number
                        </p>
                        <p className="font-medium text-gray-900">
                          {userProfile.phone}
                        </p>
                      </div>
                    )}

                    {userProfile.linkedIn && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          LinkedIn Profile
                        </p>
                        <p className="font-medium text-gray-900">
                          {userProfile.linkedIn}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Note from Employer */}
            {selectedApplication.note && (
              <div className="mt-8">
                <h4 className="text-lg font-medium text-gray-900 mb-4">
                  Note from Employer
                </h4>
                <div className="bg-amber-50 rounded-xl p-5 border border-amber-200">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare size={18} className="text-amber-600" />
                    <p className="font-medium text-amber-800">
                      Employer Feedback
                    </p>
                  </div>
                  <p className="text-amber-700 leading-relaxed">
                    "{selectedApplication.note}"
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="border-t border-gray-200 p-6">
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCloseModal}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 to-white flex items-center justify-center p-6">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-sky-200 border-t-sky-600 mb-6"></div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Loading Applications
          </h2>
          <p className="text-gray-600">
            Please wait while we fetch your data...
          </p>
        </div>
      </div>
    );
  }

  const stats = getApplicationStats();

  // Status filter options
  const statusFilters = [
    { value: "all", label: "All Applications" },
    { value: "SUBMITTED", label: "Submitted" },
    { value: "PENDING", label: "Pending" },
    { value: "REVIEWED", label: "Reviewed" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-white">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                My Applications
              </h1>
              <p className="text-gray-600 mt-2">
                Track and manage your job applications
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center bg-sky-50 px-6 py-4 rounded-xl">
                <p className="text-sm text-gray-600 mb-1">Success Rate</p>
                <p className="text-2xl font-bold text-sky-600">
                  {stats.total > 0
                    ? Math.round((stats.approved / stats.total) * 100)
                    : 0}
                  %
                </p>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-8">
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-600 mt-1">Total</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {stats.submitted}
              </p>
              <p className="text-sm text-gray-600 mt-1">Submitted</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl font-bold text-yellow-600">
                {stats.pending}
              </p>
              <p className="text-sm text-gray-600 mt-1">Pending</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl font-bold text-emerald-600">
                {stats.approved}
              </p>
              <p className="text-sm text-gray-600 mt-1">Approved</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl font-bold text-red-600">
                {stats.rejected}
              </p>
              <p className="text-sm text-gray-600 mt-1">Rejected</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter and Sort Bar */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-sky-600" />
              <span className="font-medium text-gray-700">Filter & Sort</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {statusFilters.map((filter) => {
                const config =
                  filter.value !== "all" ? getStatusConfig(filter.value) : null;
                return (
                  <button
                    key={filter.value}
                    onClick={() => setSelectedStatus(filter.value)}
                    className={`px-4 py-2 rounded-lg border transition-colors flex items-center gap-2 ${
                      selectedStatus === filter.value
                        ? filter.value === "all"
                          ? "bg-sky-600 text-white border-sky-600"
                          : `${config.bgColor} ${config.textColor} ${config.borderColor}`
                        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {filter.value !== "all" && config && config.icon}
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Applications Grid */}
        {filteredApplications.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-6">
              <Briefcase size={32} className="text-gray-400" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">
              {selectedStatus === "all"
                ? "No Applications Yet"
                : `No ${selectedStatus} Applications`}
            </h3>
            <p className="text-gray-600 max-w-md mx-auto mb-8">
              {selectedStatus === "all"
                ? "Start your job search journey by applying to opportunities that match your skills."
                : `You don't have any applications with "${selectedStatus}" status.`}
            </p>
            <a
              href="/jobs"
              className="inline-flex items-center gap-2 px-6 py-3 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
            >
              <ExternalLink size={18} />
              Browse Available Jobs
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredApplications.map((app) => {
              const config = getStatusConfig(app.status);
              const jobDetails = getJobDetails(app);
              const appliedDate = app.appliedAt || app.createdAt;

              return (
                <div
                  key={app.id}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  {/* Application Header */}
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        {jobDetails.companyLogo ? (
                          <img
                            src={jobDetails.companyLogo}
                            alt={jobDetails.company}
                            className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center">
                            <Building size={22} className="text-sky-600" />
                          </div>
                        )}
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {jobDetails.title}
                          </h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="flex items-center gap-1.5 text-sm text-gray-600">
                              <Building size={14} />
                              {jobDetails.company}
                            </span>
                            {jobDetails.location && (
                              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                                <MapPin size={14} />
                                {jobDetails.location}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium ${config.bgColor} ${config.textColor} border ${config.borderColor}`}
                      >
                        <span className="flex items-center gap-1.5">
                          {config.icon}
                          {config.label}
                        </span>
                      </div>
                    </div>

                    {/* Application Summary */}
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">
                          Applied Date
                        </p>
                        <p className="font-medium text-gray-900">
                          {formatDate(appliedDate)}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">Status</p>
                        <p className={`font-medium ${config.accentColor}`}>
                          {config.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="p-6">
                    <div className="flex gap-3">
                      
                      <button
                        onClick={() => handleViewDetails(app)}
                        className="flex-1 px-4 py-2.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <RightChevron size={16} />
                        View Application
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Stats */}
        {filteredApplications.length > 0 && (
          <div className="mt-12 bg-white rounded-2xl border border-gray-200 p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="text-center md:text-left">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Application Insights
                </h3>
                <p className="text-gray-600">
                  Track your job search progress and success metrics
                </p>
              </div>
              <div className="flex flex-wrap gap-6 justify-center">
                <div className="text-center">
                  <p className="text-2xl font-bold text-sky-600">
                    {stats.total || 0}
                  </p>
                  <p className="text-sm text-gray-600">Total Applications</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-emerald-600">
                    {stats.approved || 0}
                  </p>
                  <p className="text-sm text-gray-600">Approved</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-sky-600">
                    {(() => {
                      // Ensure we have valid numbers
                      const total = stats.total || 0;
                      const approved = stats.approved || 0;

                      // Handle division by zero
                      if (total === 0) {
                        return "0%";
                      }

                      // Calculate and format the percentage
                      const percentage = (approved / total) * 100;
                      // Use toFixed(1) for one decimal place, or Math.round() for whole number
                      return `${Math.round(percentage)}%`;
                    })()}
                  </p>
                  <p className="text-sm text-gray-600">Approval Rate</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Application Modal */}
      {showModal && <ApplicationModal />}
    </div>
  );
}
