import { useState, useEffect } from "react";
import { listApplicationsByEmployer } from "../../api/applications";
import client from "../../api/Client";
import {
  FileText,
  Download,
  CheckCircle,
  XCircle,
  Star,
  Eye,
  Filter,
  Search,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Building,
  User,
  TrendingUp,
  BarChart3
} from "lucide-react";

export default function EmployerApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedJob, setExpandedJob] = useState(null);
  const [expandedApp, setExpandedApp] = useState(null);

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      try {
        const res = await listApplicationsByEmployer();
        setApplications(res.data || []);
      } catch (err) {
        console.error("Failed to fetch applications", err);
        setApplications([]);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  // Group applications by job
  const groupedApplications = applications.reduce((acc, app) => {
    const jobId = app.jobId || "unknown";
    if (!acc[jobId]) {
      acc[jobId] = {
        jobTitle: app.jobTitle || "Untitled Position",
        jobId: jobId,
        applications: [],
        stats: {
          total: 0,
          approved: 0,
          rejected: 0,
          pending: 0,
          reviewed: 0
        }
      };
    }
    acc[jobId].applications.push(app);
    acc[jobId].stats.total++;
    
    const status = app.status?.toUpperCase();
    if (status === "APPROVED" || status === "ACCEPTED") {
      acc[jobId].stats.approved++;
    } else if (status === "REJECTED") {
      acc[jobId].stats.rejected++;
    } else if (status === "REVIEWED") {
      acc[jobId].stats.reviewed++;
    } else {
      acc[jobId].stats.pending++;
    }
    
    return acc;
  }, {});

  // Get unique jobs for filter
  const jobOptions = Object.values(groupedApplications).map(job => ({
    id: job.jobId,
    title: job.jobTitle,
    count: job.applications.length
  }));

  // Filter applications based on selections
  const filteredGroups = Object.entries(groupedApplications).reduce((acc, [jobId, jobGroup]) => {
    if (selectedJob !== "all" && selectedJob !== jobId) return acc;
    
    const filteredApps = jobGroup.applications.filter(app => {
      // Status filter
      if (selectedStatus !== "all") {
        const appStatus = app.status?.toUpperCase();
        const selected = selectedStatus.toUpperCase();
        
        if (selected === "APPROVED") {
          if (appStatus !== "APPROVED" && appStatus !== "ACCEPTED") return false;
        } else if (appStatus !== selected) {
          return false;
        }
      }
      
      // Search filter
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const name = (app.seekerName || "").toLowerCase();
        const email = (app.seekerEmail || "").toLowerCase();
        const job = (app.jobTitle || "").toLowerCase();
        
        if (!name.includes(term) && !email.includes(term) && !job.includes(term)) {
          return false;
        }
      }
      
      return true;
    });
    
    if (filteredApps.length > 0) {
      acc[jobId] = {
        ...jobGroup,
        applications: filteredApps
      };
    }
    
    return acc;
  }, {});

  const updateStatus = async (appId, status) => {
    try {
      await client.put(`/api/applications/employer/${appId}/status?status=${status}`);
      setApplications(prev =>
        prev.map(app => (app.id === appId ? { ...app, status } : app))
      );
    } catch (err) {
      console.error("Failed to update status", err);
      alert("Failed to update application status. Please try again.");
    }
  };

  const downloadCV = (appId) => {
    const link = document.createElement('a');
    link.href = `/api/cv/file/employer/${appId}/download`;
    link.download = `CV_${appId}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusColor = (status) => {
    const s = status?.toUpperCase();
    if (s === "APPROVED" || s === "ACCEPTED") {
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    }
    if (s === "REJECTED") {
      return "bg-red-100 text-red-700 border-red-200";
    }
    if (s === "REVIEWED") {
      return "bg-amber-100 text-amber-700 border-amber-200";
    }
    if (s === "SUBMITTED") {
      return "bg-blue-100 text-blue-700 border-blue-200";
    }
    return "bg-gray-100 text-gray-700 border-gray-200";
  };

  const getStatusIcon = (status) => {
    const s = status?.toUpperCase();
    if (s === "APPROVED" || s === "ACCEPTED") {
      return <CheckCircle className="w-4 h-4" />;
    }
    if (s === "REJECTED") {
      return <XCircle className="w-4 h-4" />;
    }
    if (s === "REVIEWED") {
      return <Eye className="w-4 h-4" />;
    }
    return <FileText className="w-4 h-4" />;
  };

  const getStatusLabel = (status) => {
    const s = status?.toUpperCase();
    if (s === "APPROVED" || s === "ACCEPTED") return "Approved";
    if (s === "REJECTED") return "Rejected";
    if (s === "REVIEWED") return "Reviewed";
    if (s === "SUBMITTED") return "Submitted";
    return "Pending";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center w-full max-w-[100vw] overflow-x-hidden">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-sky-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 w-full max-w-[100vw] overflow-x-hidden">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 shadow-sm flex items-center justify-center">
                  <FileText className="w-6 h-6 text-sky-600" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Application Management</h1>
                  <p className="text-gray-600 mt-1">Review and manage all job applications</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">{applications.length}</div>
                <div className="text-sm text-gray-600">Total Applications</div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-8">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name, email, or job title..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="flex gap-4">
                <div className="w-48">
                  <select
                    value={selectedJob}
                    onChange={(e) => setSelectedJob(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white"
                  >
                    <option value="all">All Jobs</option>
                    {jobOptions.map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.title} ({job.count})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="w-48">
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending Review</option>
                    <option value="submitted">Submitted</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* Quick Stats */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center p-3 bg-white border border-gray-200 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">{applications.length}</div>
                <div className="text-sm text-gray-600">Total</div>
              </div>
              <div className="text-center p-3 bg-white border border-emerald-100 rounded-lg">
                <div className="text-2xl font-bold text-emerald-600">
                  {applications.filter(a => a.status?.toUpperCase() === "APPROVED" || a.status?.toUpperCase() === "ACCEPTED").length}
                </div>
                <div className="text-sm text-gray-600">Approved</div>
              </div>
              <div className="text-center p-3 bg-white border border-red-100 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {applications.filter(a => a.status?.toUpperCase() === "REJECTED").length}
                </div>
                <div className="text-sm text-gray-600">Rejected</div>
              </div>
              <div className="text-center p-3 bg-white border border-amber-100 rounded-lg">
                <div className="text-2xl font-bold text-amber-600">
                  {applications.filter(a => a.status?.toUpperCase() === "REVIEWED").length}
                </div>
                <div className="text-sm text-gray-600">Reviewed</div>
              </div>
              <div className="text-center p-3 bg-white border border-blue-100 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {applications.filter(a => 
                    !["APPROVED", "ACCEPTED", "REJECTED", "REVIEWED"].includes(a.status?.toUpperCase())
                  ).length}
                </div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
            </div>
          </div>
        </div>

        {/* Applications by Job */}
        <div className="space-y-6">
          {Object.entries(filteredGroups).map(([jobId, jobGroup]) => (
            <div key={jobId} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              {/* Job Header */}
              <div 
                className="p-6 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpandedJob(expandedJob === jobId ? null : jobId)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                      <Briefcase className="w-5 h-5 text-sky-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{jobGroup.jobTitle}</h3>
                      <p className="text-sm text-gray-600">
                        {jobGroup.applications.length} application{jobGroup.applications.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-6">
                      <div className="text-center">
                        <div className="text-lg font-bold text-emerald-600">{jobGroup.stats.approved}</div>
                        <div className="text-xs text-gray-500">Approved</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-red-600">{jobGroup.stats.rejected}</div>
                        <div className="text-xs text-gray-500">Rejected</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-amber-600">{jobGroup.stats.reviewed}</div>
                        <div className="text-xs text-gray-500">Reviewed</div>
                      </div>
                    </div>
                    
                    <button className="p-2 text-gray-400 hover:text-gray-600">
                      {expandedJob === jobId ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Applications List */}
              {expandedJob === jobId && (
                <div className="p-6">
                  {jobGroup.applications.length === 0 ? (
                    <div className="text-center py-8">
                      <Filter className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No applications match your filters</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {jobGroup.applications.map((app, index) => (
                        <div 
                          key={app.id || index} 
                          className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                        >
                          {/* Applicant Header */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                                <User className="w-6 h-6 text-gray-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">{app.seekerName || "Applicant"}</h4>
                                <p className="text-sm text-gray-600">{app.seekerEmail}</p>
                              </div>
                            </div>
                            
                            <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(app.status)} flex items-center gap-1`}>
                              {getStatusIcon(app.status)}
                              {getStatusLabel(app.status)}
                            </div>
                          </div>
                          
                          {/* Application Details */}
                          <div className="space-y-3 mb-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              Applied {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "Recently"}
                            </div>
                            
                            {app.coverLetter && (
                              <div>
                                <p className="text-sm text-gray-500 mb-1">Cover Letter</p>
                                <p className="text-sm text-gray-700 line-clamp-2">{app.coverLetter}</p>
                              </div>
                            )}
                          </div>
                          
                          {/* Actions */}
                          <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                            <button
                              onClick={() => downloadCV(app.id)}
                              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                            >
                              <Download className="w-4 h-4" />
                              Download CV
                            </button>
                            
                            <button
                              onClick={() => setExpandedApp(expandedApp === app.id ? null : app.id)}
                              className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                              {expandedApp === app.id ? "Less" : "More"} Details
                            </button>
                          </div>
                          
                          {/* Status Actions */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              onClick={() => updateStatus(app.id, "APPROVED")}
                              className="flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Approve
                            </button>
                            
                            <button
                              onClick={() => updateStatus(app.id, "REJECTED")}
                              className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                            >
                              <XCircle className="w-4 h-4" />
                              Reject
                            </button>
                            
                            <button
                              onClick={() => updateStatus(app.id, "REVIEWED")}
                              className="flex items-center gap-2 px-3 py-2 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                              Mark Reviewed
                            </button>
                            
                            <button
                              onClick={() => updateStatus(app.id, "SUBMITTED")}
                              className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                            >
                              <FileText className="w-4 h-4" />
                              Reset to Submitted
                            </button>
                          </div>
                          
                          {/* Expanded Details */}
                          {expandedApp === app.id && (
                            <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <p className="text-gray-500">Application ID</p>
                                  <p className="font-medium text-gray-900">{app.id}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500">Job ID</p>
                                  <p className="font-medium text-gray-900">{app.jobId}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500">Current Status</p>
                                  <p className="font-medium text-gray-900">{getStatusLabel(app.status)}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500">Last Updated</p>
                                  <p className="font-medium text-gray-900">
                                    {app.updatedAt ? new Date(app.updatedAt).toLocaleString() : "N/A"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          
          {Object.keys(filteredGroups).length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <Filter className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No applications found</h3>
              <p className="text-gray-600">
                {applications.length === 0 
                  ? "You haven't received any applications yet. Post jobs to start receiving applications."
                  : "No applications match your current filters. Try adjusting your search or filters."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Global styles */}
      <style>{`
        .line-clamp-2 {
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
        }
      `}</style>
    </div>
  );
}