import { useEffect, useState } from "react";
import client from "../../api/Client";
import {
  Briefcase,
  MapPin,
  Edit,
  Trash2,
  Save,
  X,
  Eye,
  EyeOff,
  Calendar,
  Tag,
  Mail,
  Building,
  Filter,
  Search,
  CheckCircle,
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Plus
} from "lucide-react";

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingJob, setEditingJob] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [expandedDescriptions, setExpandedDescriptions] = useState({});

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await client.get("/api/jobs/employer/me");
      setJobs(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job? This action cannot be undone.")) {
      return;
    }
    
    try {
      await client.delete(`/api/jobs/${id}`);
      setJobs(jobs.filter((j) => j.id !== id));
      setSuccess("Job deleted successfully!");
      setError(null);
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error(err);
      setError("Failed to delete job.");
      setSuccess(null);
    }
  };

  const handleEdit = (job) => {
    setEditingJob({ ...job });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await client.put(`/api/jobs/${editingJob.id}`, editingJob);
      setJobs(jobs.map((j) => (j.id === editingJob.id ? res.data : j)));
      setEditingJob(null);
      setSuccess("Job updated successfully!");
      setError(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to update job.");
      setSuccess(null);
    }
  };

  const toggleDescription = (id) => {
    setExpandedDescriptions(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const toggleJobStatus = async (job) => {
    try {
      const updatedJob = { ...job, active: !job.active };
      const res = await client.put(`/api/jobs/${job.id}`, updatedJob);
      setJobs(jobs.map((j) => (j.id === job.id ? res.data : j)));
      setSuccess(`Job ${updatedJob.active ? 'activated' : 'deactivated'} successfully!`);
      setError(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error(err);
      setError("Failed to update job status.");
      setSuccess(null);
    }
  };

  const truncateDescription = (text, maxLength = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Filter jobs based on search and filter
  const filteredJobs = jobs.filter(job => {
    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matches = 
        job.title?.toLowerCase().includes(term) ||
        job.description?.toLowerCase().includes(term) ||
        job.location?.toLowerCase().includes(term) ||
        job.tags?.toLowerCase().includes(term);
      if (!matches) return false;
    }
    
    // Active filter
    if (activeFilter === "active") return job.active === true;
    if (activeFilter === "inactive") return job.active === false;
    
    return true;
  });

  const employmentTypes = [
    { value: "FULL_TIME", label: "Full Time" },
    { value: "PART_TIME", label: "Part Time" },
    { value: "CONTRACT", label: "Contract" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center w-full max-w-[100vw] overflow-x-hidden">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-sky-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your jobs...</p>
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
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Manage Jobs</h1>
                  <p className="text-gray-600 mt-1">View, edit, and manage all your job listings</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">{jobs.length}</div>
                <div className="text-sm text-gray-600">Total Jobs</div>
              </div>
              <button
                onClick={() => window.location.href = "/employer/post-job"}
                className="px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <Plus className="w-5 h-5" />
                Post New Job
              </button>
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5" />
              <div>
                <p className="font-medium text-emerald-800">{success}</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search jobs by title, description, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="w-48">
                <select
                  value={activeFilter}
                  onChange={(e) => setActiveFilter(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white"
                >
                  <option value="all">All Jobs</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
              </div>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{jobs.length}</div>
              <div className="text-sm text-gray-600">Total Jobs</div>
            </div>
            <div className="text-center p-4 bg-white border border-emerald-100 rounded-lg">
              <div className="text-2xl font-bold text-emerald-600">
                {jobs.filter(j => j.active === true).length}
              </div>
              <div className="text-sm text-gray-600">Active Jobs</div>
            </div>
            <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">
                {jobs.filter(j => j.active === false).length}
              </div>
              <div className="text-sm text-gray-600">Inactive Jobs</div>
            </div>
            <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">
                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </div>
              <div className="text-sm text-gray-600">Last Updated</div>
            </div>
          </div>
        </div>

        {/* Jobs List */}
        <div className="space-y-6">
          {filteredJobs.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <Filter className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No jobs found</h3>
              <p className="text-gray-600">
                {jobs.length === 0 
                  ? "You haven't posted any jobs yet. Start by posting your first job."
                  : "No jobs match your current filters. Try adjusting your search or filters."}
              </p>
              {jobs.length === 0 && (
                <button
                  onClick={() => window.location.href = "/employer/post-job"}
                  className="mt-6 px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors"
                >
                  Post Your First Job
                </button>
              )}
            </div>
          ) : (
            filteredJobs.map((job) => (
              editingJob?.id === job.id ? (
                /* Edit Form */
                <div key={job.id} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                        <Edit className="w-5 h-5 text-sky-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Edit Job</h3>
                        <p className="text-sm text-gray-600">Update job details</p>
                      </div>
                    </div>
                  </div>
                  
                  <form onSubmit={handleUpdate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Job Title *
                        </label>
                        <input
                          type="text"
                          value={editingJob.title}
                          onChange={(e) =>
                            setEditingJob({ ...editingJob, title: e.target.value })
                          }
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Location *
                        </label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="text"
                            value={editingJob.location}
                            onChange={(e) =>
                              setEditingJob({ ...editingJob, location: e.target.value })
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                            required
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Employment Type *
                        </label>
                        <select
                          value={editingJob.employmentType}
                          onChange={(e) =>
                            setEditingJob({ ...editingJob, employmentType: e.target.value })
                          }
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
                          required
                        >
                          {employmentTypes.map(type => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Company Email *
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="email"
                            value={editingJob.companyEmail}
                            onChange={(e) =>
                              setEditingJob({ ...editingJob, companyEmail: e.target.value })
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                            required
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Job Description *
                      </label>
                      <textarea
                        value={editingJob.description}
                        onChange={(e) =>
                          setEditingJob({ ...editingJob, description: e.target.value })
                        }
                        rows="5"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none"
                        required
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tags
                        </label>
                        <div className="relative">
                          <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="text"
                            value={editingJob.tags || ""}
                            onChange={(e) =>
                              setEditingJob({ ...editingJob, tags: e.target.value })
                            }
                            placeholder="react, javascript, senior, remote"
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Separate tags with commas</p>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center h-5">
                            <input
                              type="checkbox"
                              checked={editingJob.active}
                              onChange={(e) =>
                                setEditingJob({ ...editingJob, active: e.target.checked })
                              }
                              className="w-4 h-4 text-sky-600 border-gray-300 rounded focus:ring-sky-500"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Active Status</label>
                            <p className="text-xs text-gray-500">Make job visible to candidates</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded text-sm font-medium ${
                          editingJob.active 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {editingJob.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex gap-3 pt-6 border-t border-gray-200">
                      <button
                        type="submit"
                        className="px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors flex items-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingJob(null)}
                        className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                      >
                        <X className="w-5 h-5" />
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* Job Card Display */
                <div key={job.id} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center flex-shrink-0">
                          <Briefcase className="w-6 h-6 text-sky-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                            <span className={`px-3 py-1 rounded text-sm font-medium ${
                              job.active 
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                                : 'bg-gray-100 text-gray-800 border border-gray-200'
                            }`}>
                              {job.active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 mb-4">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-100">
                              <MapPin className="w-3 h-3 mr-1" />
                              {job.location}
                            </span>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-50 text-purple-700 border border-purple-100">
                              <Building className="w-3 h-3 mr-1" />
                              {job.employmentType?.replace('_', ' ')}
                            </span>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-50 text-gray-700 border border-gray-100">
                              <Calendar className="w-3 h-3 mr-1" />
                              {new Date(job.postedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          </div>
                          
                          <div className="mb-4">
                            <p className="text-gray-600 text-sm">
                              {expandedDescriptions[job.id] 
                                ? job.description
                                : truncateDescription(job.description, 200)
                              }
                            </p>
                            {job.description.length > 200 && (
                              <button
                                onClick={() => toggleDescription(job.id)}
                                className="mt-2 text-sky-600 hover:text-sky-700 text-sm font-medium flex items-center gap-1"
                              >
                                {expandedDescriptions[job.id] ? (
                                  <>
                                    <ChevronUp className="w-4 h-4" />
                                    Show Less
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="w-4 h-4" />
                                    Read More
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                          
                          {job.tags && (
                            <div className="flex flex-wrap gap-2">
                              {job.tags.split(',').map((tag, index) => (
                                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                  {tag.trim()}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-3 lg:w-48">
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => toggleJobStatus(job)}
                          className={`w-full py-2.5 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${
                            job.active
                              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                        >
                          {job.active ? (
                            <>
                              <EyeOff className="w-4 h-4" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <Eye className="w-4 h-4" />
                              Activate
                            </>
                          )}
                        </button>
                        
                        <button
                          onClick={() => handleEdit(job)}
                          className="w-full py-2.5 px-4 bg-sky-600 text-white rounded-lg font-medium hover:bg-sky-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        
                        <button
                          onClick={() => handleDelete(job.id)}
                          className="w-full py-2.5 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                      
                      <div className="text-xs text-gray-500 mt-2">
                        <div className="flex items-center gap-2">
                          <Mail className="w-3 h-3" />
                          <span>{job.companyEmail}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            ))
          )}
        </div>
      </div>
    </div>
  );
}