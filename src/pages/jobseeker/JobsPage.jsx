import { useEffect, useState } from "react";
import client from "../../api/Client";
import { listApplications } from "../../api/applications";
import { 
  Briefcase, 
  Building, 
  MapPin, 
  Calendar, 
  Mail, 
  Tag, 
  CheckCircle, 
  Clock,
  FileText,
  Eye,
  Search,
  Filter,
  X,
  ChevronDown,
  DollarSign,
  TrendingUp,
  Users
} from "lucide-react";

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [cvFiles, setCvFiles] = useState([]);
  const [role, setRole] = useState(null);
  const [message, setMessage] = useState({ type: null, text: null });
  const [selectedCv, setSelectedCv] = useState({});
  const [loading, setLoading] = useState(true);

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    employmentType: "all",
    location: "all",
    tags: []
  });
  const [showFilters, setShowFilters] = useState(false);
  const [availableTags, setAvailableTags] = useState([]);
  const [availableLocations, setAvailableLocations] = useState([]);
  const [availableEmploymentTypes, setAvailableEmploymentTypes] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch jobs
        const jobsRes = await client.get("/api/jobs");
        const activeJobs = jobsRes.data.filter(job => job.active === true);
        setJobs(activeJobs);
        setFilteredJobs(activeJobs);

        // Extract unique data for filters
        const tags = [...new Set(activeJobs.flatMap(job => 
          job.tags ? job.tags.split(',').map(tag => tag.trim()) : []
        ))];
        setAvailableTags(tags);

        const locations = [...new Set(activeJobs
          .map(job => job.location)
          .filter(Boolean)
        )];
        setAvailableLocations(locations);

        const employmentTypes = [...new Set(activeJobs
          .map(job => job.employmentType)
          .filter(Boolean)
        )];
        setAvailableEmploymentTypes(employmentTypes);

        // Fetch current user role
        const userRes = await client.get("/api/users/me");
        setRole(userRes.data.role);

        // Fetch applications for current seeker
        const appsRes = await listApplications();
        setApplications(appsRes.data);

        // Fetch CV files for current seeker
        const cvRes = await client.get("/api/cv/file");
        setCvFiles(cvRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
        if (error.response?.status !== 401) {
          setMessage({ type: "error", text: "Failed to load data. Please try again later." });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Apply search and filters
  useEffect(() => {
    let result = jobs;

    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(job => 
        job.title?.toLowerCase().includes(query) ||
        job.company?.toLowerCase().includes(query) ||
        job.description?.toLowerCase().includes(query) ||
        job.tags?.toLowerCase().includes(query)
      );
    }

    // Apply employment type filter
    if (filters.employmentType !== "all") {
      result = result.filter(job => job.employmentType === filters.employmentType);
    }

    // Apply location filter
    if (filters.location !== "all") {
      result = result.filter(job => job.location === filters.location);
    }

    // Apply tags filter
    if (filters.tags.length > 0) {
      result = result.filter(job => {
        const jobTags = job.tags ? job.tags.split(',').map(tag => tag.trim()) : [];
        return filters.tags.some(tag => jobTags.includes(tag));
      });
    }

    setFilteredJobs(result);
  }, [jobs, searchQuery, filters]);

  const handleApply = async (jobId) => {
    try {
      const cvFileId = selectedCv[jobId];
      if (!cvFileId) {
        setMessage({ type: "error", text: "Please select a CV file before applying." });
        return;
      }

      const res = await client.post(`/api/applications/`, { jobId, cvFileId });
      setApplications([...applications, res.data]);
      setMessage({ 
        type: "success", 
        text: "Application submitted successfully!" 
      });
      
      // Clear selected CV for this job after successful application
      setSelectedCv(prev => {
        const newState = { ...prev };
        delete newState[jobId];
        return newState;
      });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to apply for this position.";
      setMessage({ type: "error", text: msg });
    }
  };

  const getApplicationForJob = (jobId) => {
    return applications.find(app => 
      app.jobId === jobId || 
      app.job?.id === jobId ||
      (app.jobId && app.jobId.toString() === jobId.toString())
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const handleTagToggle = (tag) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const clearFilters = () => {
    setSearchQuery("");
    setFilters({
      employmentType: "all",
      location: "all",
      tags: []
    });
  };

  const handleClearTag = (tag) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-sky-200 border-t-sky-600 mb-4"></div>
          <p className="text-gray-600">Loading available positions...</p>
        </div>
      </div>
    );
  }

  const activeJobs = filteredJobs;
  const hasActiveFilters = searchQuery || filters.employmentType !== "all" || filters.location !== "all" || filters.tags.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-sky-100 flex items-center justify-center">
                <Briefcase size={24} className="text-sky-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Available Positions</h1>
                <p className="text-gray-600 mt-1">
                  Browse and apply for exciting career opportunities
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-center bg-white px-6 py-4 rounded-xl border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Open Positions</p>
                <p className="text-2xl font-bold text-sky-600">{activeJobs.length}</p>
              </div>
              <div className="text-center bg-white px-6 py-4 rounded-xl border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Active Applications</p>
                <p className="text-2xl font-bold text-emerald-600">{applications.length}</p>
              </div>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
            <div className="space-y-6">
              {/* Search Bar */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={20} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search jobs by title, company, or keywords..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white text-gray-900"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <X size={20} className="text-gray-400 hover:text-gray-600" />
                  </button>
                )}
              </div>

              {/* Filter Controls */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-sky-600 transition-colors"
                  >
                    <Filter size={18} />
                    <span>Filters</span>
                    <ChevronDown size={16} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-red-600 transition-colors text-sm"
                    >
                      <X size={16} />
                      Clear all filters
                    </button>
                  )}
                </div>

                {/* Active Filters Display */}
                {hasActiveFilters && (
                  <div className="flex flex-wrap gap-2">
                    {searchQuery && (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 text-sky-700 rounded-full text-sm">
                        Search: "{searchQuery}"
                        <button onClick={() => setSearchQuery("")}>
                          <X size={14} />
                        </button>
                      </span>
                    )}
                    {filters.employmentType !== "all" && (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 text-sky-700 rounded-full text-sm">
                        Type: {filters.employmentType}
                        <button onClick={() => setFilters(prev => ({ ...prev, employmentType: "all" }))}>
                          <X size={14} />
                        </button>
                      </span>
                    )}
                    {filters.location !== "all" && (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 text-sky-700 rounded-full text-sm">
                        Location: {filters.location}
                        <button onClick={() => setFilters(prev => ({ ...prev, location: "all" }))}>
                          <X size={14} />
                        </button>
                      </span>
                    )}
                    {filters.tags.map(tag => (
                      <span key={tag} className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 text-sky-700 rounded-full text-sm">
                        {tag}
                        <button onClick={() => handleClearTag(tag)}>
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Filter Options (Collapsible) */}
                {showFilters && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-gray-200">
                    {/* Employment Type Filter */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Employment Type</h4>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="employmentType"
                            checked={filters.employmentType === "all"}
                            onChange={() => setFilters(prev => ({ ...prev, employmentType: "all" }))}
                            className="h-4 w-4 text-sky-600 focus:ring-sky-500"
                          />
                          <span className="text-gray-600">All Types</span>
                        </label>
                        {availableEmploymentTypes.map(type => (
                          <label key={type} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="employmentType"
                              checked={filters.employmentType === type}
                              onChange={() => setFilters(prev => ({ ...prev, employmentType: type }))}
                              className="h-4 w-4 text-sky-600 focus:ring-sky-500"
                            />
                            <span className="text-gray-600">{type}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Location Filter */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Location</h4>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="location"
                            checked={filters.location === "all"}
                            onChange={() => setFilters(prev => ({ ...prev, location: "all" }))}
                            className="h-4 w-4 text-sky-600 focus:ring-sky-500"
                          />
                          <span className="text-gray-600">All Locations</span>
                        </label>
                        {availableLocations.map(location => (
                          <label key={location} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="location"
                              checked={filters.location === location}
                              onChange={() => setFilters(prev => ({ ...prev, location }))}
                              className="h-4 w-4 text-sky-600 focus:ring-sky-500"
                            />
                            <span className="text-gray-600">{location}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Tags Filter */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Skills & Tags</h4>
                      <div className="flex flex-wrap gap-2">
                        {availableTags.map(tag => (
                          <button
                            key={tag}
                            onClick={() => handleTagToggle(tag)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                              filters.tags.includes(tag)
                                ? 'bg-sky-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-gray-600">
              Showing <span className="font-semibold text-gray-900">{activeJobs.length}</span> of{" "}
              <span className="font-semibold text-gray-900">{jobs.length}</span> positions
            </p>
            
            

          </div>
        </div>

        {/* Message Alert */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-xl border ${
            message.type === "success" 
              ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
              : "bg-red-50 border-red-200 text-red-800"
          }`}>
            <div className="flex items-center gap-2">
              {message.type === "success" ? (
                <CheckCircle size={20} />
              ) : (
                <Clock size={20} />
              )}
              <p>{message.text}</p>
            </div>
          </div>
        )}

        {/* Jobs List */}
        {activeJobs.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-6">
              <Search size={32} className="text-gray-400" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">
              {hasActiveFilters ? "No matching positions found" : "No Active Positions Available"}
            </h3>
            <p className="text-gray-600 max-w-md mx-auto mb-8">
              {hasActiveFilters 
                ? "Try adjusting your search terms or filters to find more positions."
                : "All current positions have been filled or are temporarily closed. Please check back later for new opportunities."}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-2 px-6 py-3 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
              >
                <X size={18} />
                Clear filters and show all positions
              </button>
            )}
            {role === "employer" && !hasActiveFilters && (
              <button
                onClick={() => window.location.href = "/jobs/create"}
                className="inline-flex items-center gap-2 px-6 py-3 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
              >
                <Briefcase size={18} />
                Create New Position
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeJobs.map((job) => {
              const application = getApplicationForJob(job.id);
              const isApplied = !!application;
              const hasSelectedCV = !!selectedCv[job.id];

              return (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  {/* Job Header */}
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        {job.companyLogo ? (
                          <img
                            src={job.companyLogo}
                            alt={job.company}
                            className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center">
                            <Building size={22} className="text-sky-600" />
                          </div>
                        )}
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="flex items-center gap-1.5 text-sm text-gray-600">
                              <Building size={14} />
                              {job.company}
                            </span>
                            {job.location && (
                              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                                <MapPin size={14} />
                                {job.location}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Status Badge */}
                      <div className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-medium">
                        Active Position
                      </div>
                    </div>

                    {/* Job Description Preview */}
                    <p className="text-gray-600 line-clamp-2 mb-4">
                      {job.description || "No description available."}
                    </p>

                    {/* Job Details */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">Employment Type</p>
                        <p className="font-medium text-gray-900">{job.employmentType || "Full-time"}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">Posted</p>
                        <p className="font-medium text-gray-900">{formatDate(job.postedAt)}</p>
                      </div>
                    </div>

                    {/* Tags */}
                    {job.tags && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        <Tag size={14} className="text-gray-400 mt-1" />
                        {job.tags.split(',').map((tag, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-sky-50 text-sky-700 rounded-full text-xs font-medium"
                          >
                            {tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Section */}
                  <div className="p-6">
                    {role === "employer" ? (
                      <button
                        onClick={() => window.location.href = `/employer/applications?job=${job.id}`}
                        className="w-full px-4 py-3 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <Eye size={16} />
                        View Applications
                      </button>
                    ) : role === "admin" ? (
                      <div className="text-center py-2 text-gray-500 text-sm">
                        Admin view only
                      </div>
                    ) : isApplied ? (
                      <div className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
                        <CheckCircle size={18} />
                        <span className="font-medium">Application Submitted</span>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* CV Selection */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select CV to Apply
                          </label>
                          <select
                            value={selectedCv[job.id] || ""}
                            onChange={(e) => setSelectedCv({ 
                              ...selectedCv, 
                              [job.id]: e.target.value 
                            })}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent bg-white text-gray-900"
                          >
                            <option value="">Choose a CV file</option>
                            {cvFiles.map((cv) => (
                              <option key={cv.id} value={cv.id}>
                                {cv.filename}
                              </option>
                            ))}
                          </select>
                          {cvFiles.length === 0 && (
                            <p className="text-sm text-amber-600 mt-2">
                              No CV files uploaded. Please upload a CV first.
                            </p>
                          )}
                        </div>

                        {/* Apply Button */}
                        <button
                          onClick={() => handleApply(job.id)}
                          disabled={!hasSelectedCV || cvFiles.length === 0}
                          className={`w-full px-4 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${
                            hasSelectedCV && cvFiles.length > 0
                              ? "bg-sky-600 text-white hover:bg-sky-700"
                              : "bg-gray-100 text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          <FileText size={16} />
                          {hasSelectedCV ? "Submit Application" : "Select CV to Apply"}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Contact Information */}
                  <div className="px-6 pb-6">
                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail size={14} />
                        <span>Contact: {job.companyEmail}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Note */}
        {activeJobs.length > 0 && (
          <div className="mt-12 bg-white rounded-2xl border border-gray-200 p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Need help finding the right position?
                </h3>
                <p className="text-gray-600">
                  Use our search and filter tools to narrow down opportunities that match your skills and preferences.
                </p>
              </div>
              <div className="flex gap-3">
                
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}