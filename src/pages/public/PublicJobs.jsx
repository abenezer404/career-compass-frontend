import { useEffect, useState } from "react";
import client from "../../api/Client.js";
import { 
  FaMapMarkerAlt, 
  FaBuilding, 
  FaBriefcase, 
  FaClock, 
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaArrowRight
} from "react-icons/fa";

export default function PublicJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredJobs, setFilteredJobs] = useState([]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const res = await client.get("/api/jobs");
        setJobs(res.data);
        setFilteredJobs(res.data);
        setError("");
      } catch (err) {
        setError("Unable to load job listings. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredJobs(jobs);
    } else {
      const filtered = jobs.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredJobs(filtered);
    }
  }, [searchTerm, jobs]);

  const formatDate = (dateString) => {
    if (!dateString) return "Recently posted";
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Header - Sky Blue Gradient */}
      <div className="bg-linear-to-r from-blue-500 to-sky-500 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Explore Available Opportunities</h1>
            <p className="text-xl text-sky-100 mb-8">
              Browse our curated job listings from leading companies. Find roles that match your skills and career aspirations.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Bar */}
        <div className="mb-8">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 md:p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search jobs by title, company, or keyword"
                    className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none transition"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              
            </div>
            
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-sm text-gray-600">
                Showing {filteredJobs.length} of {jobs.length} jobs
              </span>
              {searchTerm && (
                <span className="text-sm text-sky-600 bg-sky-50 px-3 py-1 rounded-full">
                  Search: "{searchTerm}"
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sky-500"></div>
            <p className="mt-4 text-gray-600">Loading job listings...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <p className="text-red-600 font-medium">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 text-sky-600 hover:text-sky-800 font-medium"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Jobs Grid */}
        {!loading && !error && (
          <>
            {filteredJobs.length === 0 ? (
              <div className="bg-gray-50 rounded-xl p-12 text-center">
                <FaSearch className="text-gray-400 text-5xl mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-700 mb-2">No jobs found</h3>
                <p className="text-gray-600 mb-6">
                  {searchTerm ? `No jobs match "${searchTerm}". Try different keywords.` : 'No job listings available at the moment.'}
                </p>
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm("")}
                    className="text-sky-600 hover:text-sky-800 font-medium"
                  >
                    Clear search
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white border border-gray-200 rounded-xl hover:shadow-lg transition-all duration-300 hover:border-sky-200"
                  >
                    <div className="p-6">
                      {/* Job Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="h-12 w-12 rounded-lg bg-sky-50 flex items-center justify-center">
                              <FaBuilding className="text-sky-500" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                              <p className="text-sky-700 font-medium">{job.companyName || "Company not specified"}</p>
                            </div>
                          </div>
                        </div>
                        <span className="text-sm text-sky-600 bg-sky-50 px-3 py-1 rounded-full flex items-center">
                          <FaClock className="mr-1" />
                          {formatDate(job.createdAt)}
                        </span>
                      </div>

                      {/* Job Details */}
                      <div className="space-y-3 mb-6">
                        {job.location && (
                          <div className="flex items-center text-gray-600">
                            <FaMapMarkerAlt className="mr-2 text-gray-400" />
                            <span>{job.location}</span>
                          </div>
                        )}
                        {job.type && (
                          <div className="flex items-center text-gray-600">
                            <FaBriefcase className="mr-2 text-gray-400" />
                            <span>{job.type}</span>
                          </div>
                        )}
                      </div>

                      {/* Job Description Preview */}
                      <div className="mb-6">
                        <p className="text-gray-700 line-clamp-3">
                          {job.description || "No description available."}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => window.location.href = `/register?redirect=/jobs/${job.id}`}
                          className="flex items-center space-x-2 bg-sky-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-sky-700 transition"
                        >
                          <span>Apply Now</span>
                          <FaArrowRight />
                        </button>
                        <button
                          onClick={() => window.location.href = `/register?redirect=/jobs/${job.id}`}
                          className="text-sky-600 hover:text-sky-800 font-medium"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Stats and CTA */}
        {!loading && !error && jobs.length > 0 && (
          <div className="mt-12">
            <div className="bg-linear-to-br from-blue-900 to-blue-800 border border-gray-200 rounded-xl p-8">
              <div className="max-w-3xl mx-auto text-center">
                <h3 className="text-2xl font-bold text-white mb-4">Ready to take the next step?</h3>
                <p className="text-white mb-8">
                  Create a free account to save jobs, track applications, and get personalized recommendations.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => window.location.href = "/register"}
                    className="bg-sky-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-sky-700 transition"
                  >
                    Create Free Account
                  </button>
                  <button
                    onClick={() => window.location.href = "/login"}
                    className="bg-white text-sky-600 border-2 border-sky-600 px-8 py-3 rounded-lg font-semibold hover:bg-sky-50 transition"
                  >
                    Sign In
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}