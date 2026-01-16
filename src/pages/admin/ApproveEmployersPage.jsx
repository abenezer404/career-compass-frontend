import { useEffect, useState, useCallback } from "react";
import client from "../../api/Client.js";
import {
  Building,
  CheckCircle,
  Clock,
  Users,
  Shield,
  Mail,
  Calendar,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  Eye,
  X,
  Download,
  Check,
  Ban,
  CheckSquare,
  XSquare,
  ChevronDown,
  Globe,
  Phone,
  MapPin,
  UserCog,
  Briefcase
} from "lucide-react";

export default function ApproveEmployersPage() {
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // 'all', 'approved', 'unapproved'
  const [notification, setNotification] = useState({ show: false, message: "", type: "" });
  const [selectedEmployer, setSelectedEmployer] = useState(null);

  // Fetch all users and filter for employers
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await client.get("/api/users");
      setAllUsers(res.data || []);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      showNotification("Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filter users to get only employers (ROLE_EMPLOYER or EMPLOYER based on your backend)
  const employers = allUsers.filter(user => {
    // Adjust this based on your actual role values
    return user.role === "EMPLOYER" || 
           user.role === "ROLE_EMPLOYER" || 
           user.role?.toUpperCase().includes("EMPLOYER");
  });

  // Filter employers based on search and status
  const filteredEmployers = employers.filter(emp => {
    const matchesSearch = 
      emp.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.fullName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === "all" || 
      (filterStatus === "approved" && emp.employerApproved) ||
      (filterStatus === "unapproved" && !emp.employerApproved);

    return matchesSearch && matchesStatus;
  });

  // Handle approve - sets employerApproved to true
  const handleApprove = async (id, email) => {
    setProcessingId(id);
    try {
      await client.put(`/api/users/${id}/approve`, { employerApproved: true });
      
      // Update local state
      setAllUsers(prev => prev.map(user => 
        user.id === id ? { ...user, employerApproved: true } : user
      ));
      
      showNotification(`✅ ${email} approved for job posting`, "success");
    } catch (error) {
      console.error("Failed to approve:", error);
      showNotification("❌ Failed to approve employer", "error");
    } finally {
      setProcessingId(null);
    }
  };

  // Handle revoke - sets employerApproved to false
  const handleRevoke = async (id, email) => {
    if (!window.confirm(`Revoke job posting permissions for ${email}?`)) {
      return;
    }
    
    setProcessingId(id);
    try {
      await client.put(`/api/users/${id}/revoke`, { employerApproved: false });
      
      // Update local state
      setAllUsers(prev => prev.map(user => 
        user.id === id ? { ...user, employerApproved: false } : user
      ));
      
      showNotification(`🔄 ${email} job posting permissions revoked`, "warning");
    } catch (error) {
      console.error("Failed to revoke:", error);
      showNotification("❌ Failed to revoke permissions", "error");
    } finally {
      setProcessingId(null);
    }
  };

  // Show notification
  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" });
    }, 3000);
  };

  // Calculate statistics
  const stats = {
    total: employers.length,
    approved: employers.filter(e => e.employerApproved).length,
    unapproved: employers.filter(e => !e.employerApproved).length,
    newToday: employers.filter(e => {
      if (!e.createdAt) return false;
      const created = new Date(e.createdAt);
      const today = new Date();
      return created.toDateString() === today.toDateString();
    }).length,
    // Add other role statistics
    totalUsers: allUsers.length,
    admins: allUsers.filter(u => u.role?.toUpperCase().includes("ADMIN")).length,
    jobSeekers: allUsers.filter(u => u.role?.toUpperCase().includes("JOB_SEEKER") || u.role?.toUpperCase().includes("USER")).length
  };

  const getDaysSinceCreation = (dateString) => {
    if (!dateString) return "N/A";
    const created = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - created) / (1000 * 60 * 60 * 24));
    return diffDays === 0 ? "Today" : `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatRole = (role) => {
    if (!role) return "Unknown";
    // Format role for display
    return role
      .replace("ROLE_", "")
      .replace(/_/g, " ")
      .toLowerCase()
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const exportToCSV = () => {
    const csvContent = [
      ['ID', 'Email', 'Full Name', 'Company', 'Role', 'Approval Status', 'Created At', 'Can Post Jobs'],
      ...filteredEmployers.map(emp => [
        emp.id,
        emp.email,
        emp.fullName || 'N/A',
        emp.companyName || 'N/A',
        formatRole(emp.role),
        emp.employerApproved ? 'Approved' : 'Pending',
        formatDate(emp.createdAt),
        emp.employerApproved ? 'Yes' : 'No'
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `employers_${filterStatus}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showNotification("📥 CSV exported successfully", "success");
  };

  const EmployerDetailModal = ({ employer, onClose }) => {
    if (!employer) return null;
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  employer.employerApproved ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                }`}>
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Employer Details</h2>
                  <p className="text-gray-600 text-sm">Review employer information</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Employer Information */}
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-600">Full Name</label>
                    <p className="font-medium">{employer.fullName || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Email</label>
                    <p className="font-medium flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {employer.email}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Company</label>
                    <p className="font-medium">{employer.companyName || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">User Role</label>
                    <div className="flex items-center gap-2">
                      <Shield className="w-3 h-3 text-sky-600" />
                      <span className="font-medium text-sky-600">{formatRole(employer.role)}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Status</label>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${employer.employerApproved ? "bg-emerald-500" : "bg-amber-500"}`}></div>
                      <span className={`font-medium ${employer.employerApproved ? "text-emerald-600" : "text-amber-600"}`}>
                        {employer.employerApproved ? "✅ Approved" : "⏳ Pending Approval"}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">User ID</label>
                    <p className="font-medium text-gray-900 font-mono">{employer.id}</p>
                  </div>
                </div>
              </div>

              {/* Account Information */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">Account Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-600">Registered</label>
                    <p className="font-medium flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(employer.createdAt)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Account Age</label>
                    <p className="font-medium">{getDaysSinceCreation(employer.createdAt)}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Account Status</label>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${employer.enabled ? "bg-emerald-500" : "bg-red-500"}`}></div>
                      <span className={`font-medium ${employer.enabled ? "text-emerald-600" : "text-red-600"}`}>
                        {employer.enabled ? "Active" : "Disabled"}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Job Posting</label>
                    <p className={`font-medium ${employer.employerApproved ? "text-emerald-600" : "text-amber-600"}`}>
                      {employer.employerApproved ? "Allowed" : "Not Allowed"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Contact Information (if available) */}
              {(employer.website || employer.phone || employer.address) && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-3">Contact Information</h3>
                  <div className="space-y-3">
                    {employer.website && (
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-gray-500" />
                        <a href={employer.website} target="_blank" rel="noopener noreferrer" className="text-sm text-sky-600 hover:underline">
                          {employer.website}
                        </a>
                      </div>
                    )}
                    {employer.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span className="text-sm">{employer.phone}</span>
                      </div>
                    )}
                    {employer.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span className="text-sm">{employer.address}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
                >
                  Close
                </button>
                {employer.employerApproved ? (
                  <button
                    onClick={() => {
                      handleRevoke(employer.id, employer.email);
                      onClose();
                    }}
                    disabled={processingId === employer.id}
                    className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {processingId === employer.id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    ) : (
                      <Ban className="w-4 h-4" />
                    )}
                    Revoke Permissions
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleApprove(employer.id, employer.email);
                      onClose();
                    }}
                    disabled={processingId === employer.id}
                    className="flex-1 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {processingId === employer.id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    Approve for Job Posting
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[100vw] mx-auto p-4 lg:p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Employer Management</h1>
              <p className="text-gray-600">Manage employer accounts and job posting permissions</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                Total Users: <span className="font-semibold text-gray-900">{stats.totalUsers}</span>
              </div>
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              
              <button
                onClick={fetchUsers}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-sm font-medium disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Employers</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="w-10 h-10 bg-sky-50 rounded-lg flex items-center justify-center">
                  <Building className="w-5 h-5 text-sky-600" />
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {stats.admins} admins • {stats.jobSeekers} job seekers
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Can Post Jobs</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
                </div>
                <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {stats.approved > 0 ? `${Math.round((stats.approved / stats.total) * 100)}% of employers` : 'No approved employers'}
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Awaiting Approval</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.unapproved}</p>
                </div>
                <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {stats.unapproved > 0 ? `${Math.round((stats.unapproved / stats.total) * 100)}% of employers` : 'All approved'}
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">New Today</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.newToday}</p>
                </div>
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                Registered within last 24 hours
              </div>
            </div>
          </div>
        </div>

        {/* Notification */}
        {notification.show && (
          <div className={`mb-4 p-4 rounded-lg flex items-center gap-3 ${
            notification.type === 'success' 
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
              : notification.type === 'warning'
              ? 'bg-amber-50 border border-amber-200 text-amber-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : notification.type === 'warning' ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <X className="w-5 h-5" />
            )}
            <p className="font-medium">{notification.message}</p>
            <button 
              onClick={() => setNotification({ show: false, message: "", type: "" })}
              className="ml-auto"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search employers by email, name, or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700">Show:</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterStatus("all")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === "all"
                      ? "bg-sky-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  All Employers ({stats.total})
                </button>
                <button
                  onClick={() => setFilterStatus("approved")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === "approved"
                      ? "bg-emerald-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Approved ({stats.approved})
                </button>
                <button
                  onClick={() => setFilterStatus("unapproved")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === "unapproved"
                      ? "bg-amber-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Pending ({stats.unapproved})
                </button>
              </div>
            </div>
          </div>
          
          {/* Results summary */}
          <div className="mt-3 text-sm text-gray-600 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                Showing <span className="font-semibold text-gray-900">{filteredEmployers.length}</span> employer(s)
                {searchTerm && (
                  <span className="ml-1">
                    for "<span className="font-medium">{searchTerm}</span>"
                  </span>
                )}
              </div>
              <div className="h-4 w-px bg-gray-300"></div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${filterStatus === 'approved' ? 'bg-emerald-500' : filterStatus === 'unapproved' ? 'bg-amber-500' : 'bg-sky-500'}`}></span>
                <span className="text-sky-600 font-medium">
                  {filterStatus === "approved" 
                    ? `${stats.approved} can post jobs` 
                    : filterStatus === "unapproved"
                    ? `${stats.unapproved} awaiting approval`
                    : `${stats.approved} approved, ${stats.unapproved} pending`
                  }
                </span>
              </div>
            </div>
            {(searchTerm || filterStatus !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setFilterStatus("all");
                }}
                className="text-sky-600 hover:text-sky-700 text-sm font-medium flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Employers Grid */}
        {loading ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-sky-600 mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Loading Users</h3>
            <p className="text-gray-600">Fetching user data from the server...</p>
          </div>
        ) : filteredEmployers.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {filterStatus === "approved" 
                ? "No Approved Employers"
                : filterStatus === "unapproved"
                ? "All Employers Are Approved"
                : "No Employers Found"
              }
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {searchTerm
                ? "No employers match your search criteria"
                : filterStatus === "unapproved"
                ? "Great! All employers have been approved for job posting."
                : employers.length === 0
                ? "No employers have registered yet. Employers will appear here when they sign up."
                : "Try adjusting your filter criteria"
              }
            </p>
            {(searchTerm || filterStatus !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setFilterStatus("all");
                }}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-sm font-medium"
              >
                Show All Employers
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredEmployers.map((emp) => {
              const isApproved = emp.employerApproved;
              
              return (
                <div
                  key={emp.id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200 group"
                >
                  {/* Status Header */}
                  <div className={`px-4 py-3 flex items-center justify-between ${
                    isApproved 
                      ? "bg-gradient-to-r from-emerald-50 to-emerald-100 border-b border-emerald-200" 
                      : "bg-gradient-to-r from-amber-50 to-amber-100 border-b border-amber-200"
                  }`}>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isApproved ? "bg-emerald-500" : "bg-amber-500"}`}></div>
                      <span className={`text-sm font-semibold ${isApproved ? "text-emerald-700" : "text-amber-700"}`}>
                        {isApproved ? "✅ Can Post Jobs" : "⏳ Pending Approval"}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 font-mono">
                      ID: {emp.id}
                    </div>
                  </div>

                  {/* Employer Card Content */}
                  <div className="p-5">
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isApproved ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                      }`}>
                        <Building className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <h3 className="font-bold text-gray-900 text-lg mb-1 truncate">
                            {emp.companyName || "Unnamed Company"}
                          </h3>
                          <span className="text-xs px-2 py-1 bg-sky-50 text-sky-600 rounded-full font-medium">
                            {formatRole(emp.role)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                          <Mail className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{emp.email}</span>
                        </div>
                        {emp.fullName && (
                          <p className="text-sm text-gray-600 truncate">{emp.fullName}</p>
                        )}
                      </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-500 mb-1">Registered</div>
                        <div className="font-medium text-gray-900 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          {formatDate(emp.createdAt)}
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-500 mb-1">Account Age</div>
                        <div className="font-medium text-gray-900">{getDaysSinceCreation(emp.createdAt)}</div>
                      </div>
                    </div>

                    {/* Account Status */}
                    <div className="mb-5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Account Status</span>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${emp.enabled ? "bg-emerald-500" : "bg-red-500"}`}></div>
                          <span className={`font-medium ${emp.enabled ? "text-emerald-600" : "text-red-600"}`}>
                            {emp.enabled ? "Active" : "Disabled"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedEmployer(emp)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-sky-300 hover:text-sky-700 flex items-center justify-center gap-1 transition-colors"
                      >
                        <Eye className="w-3 h-3" />
                        View Details
                      </button>
                      {isApproved ? (
                        <button
                          onClick={() => handleRevoke(emp.id, emp.email)}
                          disabled={processingId === emp.id}
                          className="flex-1 px-3 py-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-1 transition-colors"
                        >
                          {processingId === emp.id ? (
                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                          ) : (
                            <Ban className="w-3 h-3" />
                          )}
                          Revoke
                        </button>
                      ) : (
                        <button
                          onClick={() => handleApprove(emp.id, emp.email)}
                          disabled={processingId === emp.id}
                          className="flex-1 px-3 py-2 bg-gradient-to-r from-sky-600 to-blue-500 hover:from-sky-700 hover:to-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-1 transition-colors"
                        >
                          {processingId === emp.id ? (
                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                          ) : (
                            <Check className="w-3 h-3" />
                          )}
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Summary Footer */}
        {filteredEmployers.length > 0 && (
          <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1">
                <div className="text-center p-3">
                  <div className="text-lg font-bold text-sky-600">{stats.total}</div>
                  <div className="text-xs text-gray-600">Total Employers</div>
                </div>
                <div className="text-center p-3">
                  <div className="text-lg font-bold text-emerald-600">{stats.approved}</div>
                  <div className="text-xs text-gray-600">Can Post Jobs</div>
                </div>
                <div className="text-center p-3">
                  <div className="text-lg font-bold text-amber-600">{stats.unapproved}</div>
                  <div className="text-xs text-gray-600">Pending</div>
                </div>
                <div className="text-center p-3">
                  <div className="text-lg font-bold text-blue-600">{stats.newToday}</div>
                  <div className="text-xs text-gray-600">New Today</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-1"
                >
                  <ChevronDown className="w-4 h-4 rotate-180" />
                  Back to Top
                </button>
                <div className="text-xs text-gray-500 text-center">
                  <div>Showing {filteredEmployers.length} of {stats.total} employers</div>
                  <div className="text-gray-400">Updated just now</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <UserCog className="w-4 h-4 text-sky-600" />
              <p className="text-sm text-gray-600">
                Employer approval system • Total system users: {stats.totalUsers}
              </p>
            </div>
            <p className="text-xs text-gray-500">
              Filter: <span className="font-medium">{filterStatus}</span> • 
              {stats.admins} admins • {stats.jobSeekers} job seekers
            </p>
          </div>
        </div>
      </div>

      {/* Employer Detail Modal */}
      {selectedEmployer && (
        <EmployerDetailModal 
          employer={selectedEmployer} 
          onClose={() => setSelectedEmployer(null)} 
        />
      )}
    </div>
  );
}