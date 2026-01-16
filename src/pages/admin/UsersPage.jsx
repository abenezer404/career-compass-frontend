import { useEffect, useState } from "react";
import client from "../../api/Client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { 
  Shield, 
  User, 
  Briefcase, 
  Search, 
  Trash2, 
  Save, 
  Loader2,
  AlertCircle,
  CheckCircle,
  Users,
  Filter,
  ShieldCheck,
  Building,
  Mail,
  MoreVertical,
  RefreshCw,
  Lock,
  Eye,
  Edit,
  Check,
  X,
  ChevronDown,
  UserPlus,
  Download
} from "lucide-react";

export default function UsersPage() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    admins: 0,
    employers: 0,
    jobSeekers: 0
  });

  useEffect(() => {
    if (!user || user.role !== "ADMIN") return;
    fetchUsers();
  }, [user]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await client.get("/api/users");
      const userData = res.data || [];
      setUsers(userData);
      
      // Calculate statistics
      const statsData = {
        total: userData.length,
        admins: userData.filter(u => u.role === "ADMIN").length,
        employers: userData.filter(u => u.role === "EMPLOYER").length,
        jobSeekers: userData.filter(u => u.role === "JOB_SEEKER").length
      };
      setStats(statsData);
      
      setSuccess("Users loaded successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError("Failed to load users");
      if (err.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.id?.toString().includes(searchTerm.toLowerCase()) ||
                         u.fullName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "all" || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const handleDelete = async (id, email) => {
    if (id === user?.id) {
      setError("You cannot delete your own account");
      setTimeout(() => setError(""), 3000);
      return;
    }
    
    const confirm = window.confirm(`Delete user ${email}? This action cannot be undone.`);
    if (!confirm) return;
    
    try {
      await client.delete(`/api/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      setSuccess(`User ${email} deleted successfully`);
      setTimeout(() => setSuccess(""), 3000);
      fetchUsers(); // Refresh stats
    } catch (err) {
      console.error(err);
      setError("Failed to delete user");
      setTimeout(() => setError(""), 3000);
    }
  };

  const handleRoleChange = async (id, newRole) => {
    if (id === user?.id) {
      setError("You cannot change your own role");
      setTimeout(() => setError(""), 3000);
      return;
    }
    
    setSavingId(id);
    try {
      await client.put(`/api/users/${id}`, { role: newRole });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role: newRole } : u));
      setSuccess(`User role updated to ${newRole}`);
      setTimeout(() => setSuccess(""), 3000);
      fetchUsers(); // Refresh stats
    } catch (err) {
      console.error(err);
      setError("Failed to update role");
      setTimeout(() => setError(""), 3000);
    } finally {
      setSavingId(null);
    }
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      ADMIN: {
        icon: <ShieldCheck className="w-3 h-3" />,
        bg: "bg-gradient-to-r from-sky-500 to-blue-600",
        text: "text-white",
        label: "Administrator"
      },
      EMPLOYER: {
        icon: <Building className="w-3 h-3" />,
        bg: "bg-gradient-to-r from-blue-500 to-indigo-600",
        text: "text-white",
        label: "Employer"
      },
      JOB_SEEKER: {
        icon: <User className="w-3 h-3" />,
        bg: "bg-gradient-to-r from-cyan-500 to-teal-600",
        text: "text-white",
        label: "Job Seeker"
      }
    };
    return roleConfig[role] || { 
      icon: <User className="w-3 h-3" />, 
      bg: "bg-gray-500", 
      text: "text-white", 
      label: role 
    };
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const exportUsers = () => {
    const csvContent = [
      ['ID', 'Email', 'Full Name', 'Role', 'Created At', 'Status'],
      ...filteredUsers.map(u => [
        u.id,
        u.email,
        u.fullName || 'N/A',
        u.role,
        formatDate(u.createdAt),
        u.isActive ? 'Active' : 'Inactive'
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    setSuccess("Users exported successfully");
    setTimeout(() => setSuccess(""), 3000);
  };

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 to-white flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Access Restricted</h2>
          <p className="text-gray-600 mb-6">
            This page requires administrator privileges. Please contact your system administrator for access.
          </p>
          <button
            onClick={() => window.location.href = "/dashboard"}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-medium py-3 rounded-lg transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[100vw] mx-auto p-4 lg:p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">User Management</h1>
              <p className="text-gray-600">Manage platform users and permissions</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={exportUsers}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                Export CSV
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
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="w-10 h-10 bg-sky-50 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-sky-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Administrators</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.admins}</p>
                </div>
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Employers</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.employers}</p>
                </div>
                <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                  <Building className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Job Seekers</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.jobSeekers}</p>
                </div>
                <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-teal-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-red-700 font-medium">{error}</p>
            <button onClick={() => setError("")} className="ml-auto">
              <X className="w-4 h-4 text-red-500" />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <p className="text-emerald-700 font-medium">{success}</p>
            <button onClick={() => setSuccess("")} className="ml-auto">
              <X className="w-4 h-4 text-emerald-500" />
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by email, name, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700">Role:</span>
              </div>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm"
              >
                <option value="all">All Roles</option>
                <option value="ADMIN">Administrators</option>
                <option value="EMPLOYER">Employers</option>
                <option value="JOB_SEEKER">Job Seekers</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-sky-600 mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Loading Users</h3>
            <p className="text-gray-600">Fetching user data...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Users Found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || filterRole !== 'all' 
                ? 'Try adjusting your search criteria'
                : 'No users in the system yet'
              }
            </p>
            {(searchTerm || filterRole !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterRole('all');
                }}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-sm font-medium"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <div className="col-span-4">User Information</div>
              <div className="col-span-3">Email</div>
              <div className="col-span-3">Role</div>
              <div className="col-span-2">Actions</div>
            </div>

            {/* Users List */}
            <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
              {filteredUsers.map((u) => {
                const badge = getRoleBadge(u.role);
                const isCurrentUser = u.id === user.id;
                
                return (
                  <div
                    key={u.id}
                    className={`grid grid-cols-12 gap-4 px-6 py-4 hover:bg-gray-50 transition-colors ${isCurrentUser ? 'bg-sky-50' : ''}`}
                  >
                    {/* User Info */}
                    <div className="col-span-4 flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${badge.bg} ${badge.text}`}>
                        {badge.icon}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {u.fullName || `User ${u.id}`}
                        </div>
                        <div className="text-sm text-gray-500">
                          ID: {u.id}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {u.createdAt ? `Joined ${formatDate(u.createdAt)}` : 'N/A'}
                        </div>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="col-span-3 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700 truncate">{u.email}</span>
                    </div>

                    {/* Role */}
                    <div className="col-span-3 flex items-center gap-3">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text} flex items-center gap-1`}>
                        {badge.icon}
                        {badge.label}
                      </div>
                      
                      {!isCurrentUser && (
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          disabled={savingId === u.id}
                          className="px-2 py-1 border border-gray-300 rounded text-sm disabled:opacity-50"
                        >
                          <option value="JOB_SEEKER">Job Seeker</option>
                          <option value="EMPLOYER">Employer</option>
                          <option value="ADMIN">Administrator</option>
                        </select>
                      )}
                      
                      {isCurrentUser && (
                        <span className="text-xs text-sky-600 font-medium">(You)</span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="col-span-2 flex items-center gap-2">
                      {!isCurrentUser && (
                        <>
                          <button
                            onClick={() => handleRoleChange(u.id, u.role)}
                            disabled={savingId === u.id}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded disabled:opacity-50 flex items-center gap-1"
                          >
                            {savingId === u.id ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <Check className="w-3 h-3" />
                                Update
                              </>
                            )}
                          </button>
                          
                          <button
                            onClick={() => handleDelete(u.id, u.email)}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Table Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-sm text-gray-600">
              <div>
                Showing <span className="font-semibold text-gray-900">{filteredUsers.length}</span> of{' '}
                <span className="font-semibold text-gray-900">{users.length}</span> users
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-sky-600" />
                <span>Administrator Dashboard</span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Stats Summary */}
        <div className="mt-6 p-4 bg-white rounded-xl border border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3">
              <div className="text-lg font-bold text-sky-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Users</div>
            </div>
            <div className="text-center p-3">
              <div className="text-lg font-bold text-blue-600">{stats.admins}</div>
              <div className="text-sm text-gray-600">Administrators</div>
            </div>
            <div className="text-center p-3">
              <div className="text-lg font-bold text-indigo-600">{stats.employers}</div>
              <div className="text-sm text-gray-600">Employers</div>
            </div>
            <div className="text-center p-3">
              <div className="text-lg font-bold text-teal-600">{stats.jobSeekers}</div>
              <div className="text-sm text-gray-600">Job Seekers</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-600">
              Secure user management interface • Data updated in real-time
            </p>
            <p className="text-xs text-gray-500">
              Last refreshed: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}