import { useEffect, useState, useMemo } from "react";
import { getEmployerStats } from "../../api/dashboard";
import client from "../../api/Client";
import { 
  Briefcase, 
  Users, 
  Calendar,
  Award,
  Plus,
  Building,
  FileText,
  CheckCircle,
  XCircle,
  Eye,
  Clock,
  TrendingUp,
  PieChart,
  Filter,
  BarChart3
} from "lucide-react";

export default function EmployerDashboard() {
  const [stats, setStats] = useState({
    jobs: 0,
    applications: 0,
    interviews: 0,
    hires: 0
  });
  
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appLoading, setAppLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    
    // Fetch basic stats
    getEmployerStats()
      .then((res) => {
        setStats(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    
    // Fetch applications data
    setAppLoading(true);
    client.get("/api/applications/employer")
      .then((res) => {
        setApplications(res.data || []);
      })
      .catch((err) => {
        console.error("Error fetching applications:", err);
        setApplications([]);
      })
      .finally(() => setAppLoading(false));
  }, []);

  // Memoized calculations
  const statusDistribution = useMemo(() => {
    const distribution = {
      SUBMITTED: { count: 0, color: "bg-blue-500", label: "Submitted" },
      REVIEWED: { count: 0, color: "bg-amber-500", label: "Reviewed" },
      REJECTED: { count: 0, color: "bg-red-500", label: "Rejected" },
      ACCEPTED: { count: 0, color: "bg-emerald-500", label: "Approved" },
      PENDING: { count: 0, color: "bg-gray-500", label: "Pending" }
    };
    
    applications.forEach(app => {
      if (app && app.status) {
        const status = app.status.toUpperCase();
        if (status === "APPROVED" || status === "ACCEPTED") {
          distribution.ACCEPTED.count++;
        } else if (distribution[status]) {
          distribution[status].count++;
        }
      }
    });
    
    return distribution;
  }, [applications]);

  const appStats = useMemo(() => {
    const total = applications.length;
    const acceptedCount = statusDistribution.ACCEPTED.count;
    
    return {
      total,
      acceptedRate: total > 0 ? ((acceptedCount / total) * 100).toFixed(1) : "0.0",
      rejectedRate: total > 0 ? ((statusDistribution.REJECTED.count / total) * 100).toFixed(1) : "0.0",
      reviewRate: total > 0 ? ((statusDistribution.REVIEWED.count / total) * 100).toFixed(1) : "0.0",
      pendingRate: total > 0 ? ((statusDistribution.PENDING.count / total) * 100).toFixed(1) : "0.0",
      submittedRate: total > 0 ? ((statusDistribution.SUBMITTED.count / total) * 100).toFixed(1) : "0.0",
      acceptedCount
    };
  }, [applications, statusDistribution]);

  const recentApps = useMemo(() => {
    return applications
      .filter(app => app && app.createdAt)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [applications]);

  // Get maximum count for bar scaling
  const maxCount = useMemo(() => {
    const counts = Object.values(statusDistribution).map(item => item.count);
    return Math.max(...counts, 1); // Minimum of 1 to avoid division by zero
  }, [statusDistribution]);

  // Calculate bar heights (0-100%)
  const barHeights = useMemo(() => {
    const heights = {};
    Object.keys(statusDistribution).forEach(status => {
      heights[status] = Math.round((statusDistribution[status].count / maxCount) * 100);
    });
    return heights;
  }, [statusDistribution, maxCount]);

  const statsCards = [
    {
      title: "Active Jobs",
      value: stats.jobs || 0,
      icon: <Briefcase className="w-5 h-5" />,
      color: "text-sky-600",
      bgColor: "bg-sky-50",
      description: "Currently listed positions"
    },
    {
      title: "Total Applications",
      value: applications.length || 0,
      icon: <Users className="w-5 h-5" />,
      color: "text-sky-600",
      bgColor: "bg-sky-50",
      description: "All applications received"
    },
    {
      title: "Interviews Scheduled",
      value: stats.interviews || 0,
      icon: <Calendar className="w-5 h-5" />,
      color: "text-sky-600",
      bgColor: "bg-sky-50",
      description: "Scheduled interviews"
    },
    {
      title: "Successful Hires",
      value: stats.hires || 0,
      icon: <Award className="w-5 h-5" />,
      color: "text-sky-600",
      bgColor: "bg-sky-50",
      description: "Positions filled"
    }
  ];

  if (loading || appLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center w-full max-w-[100vw] overflow-x-hidden">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-sky-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Loading dashboard...</p>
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
                  <Building className="w-6 h-6 text-sky-600" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Employer Dashboard</h1>
                  <p className="text-gray-600 mt-1">Recruitment and application management</p>
                </div>
              </div>
            </div>
            <a href="/employer/post-job">
              <button className="px-6 py-3 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors flex items-center gap-2 shadow-sm">
                <Plus className="w-5 h-5" />
                Post New Job
              </button>
            </a>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsCards.map((card, index) => (
            <div
              key={card.title}
              className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-3 rounded-lg ${card.bgColor}`}>
                  <div className={card.color}>
                    {card.icon}
                  </div>
                </div>
              </div>
              
              <div className="space-y-1">
                <p className="text-gray-500 text-sm font-medium">{card.title}</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {card.value.toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-400 text-sm mt-2">{card.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Application Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Application Status Bar Chart */}
          {/* <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-sky-600" />
                  Application Status Distribution
                </h3>
                <p className="text-gray-500 text-sm mt-1">Visual breakdown by status</p>
              </div>
              <div className="text-sm text-gray-500">
                Total: {applications.length}
              </div>
            </div> */}
            
            {/* Bar Chart */}
            
          {/* Application Statistics */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-sky-600" />
                  Application Metrics
                </h3>
                <p className="text-gray-500 text-sm mt-1">Key performance indicators</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-gray-200">
                <div className="text-sm text-gray-500 mb-2">Total Applications</div>
                <div className="text-2xl font-bold text-gray-900">{appStats.total || 0}</div>
              </div>
              
              <div className="p-4 rounded-lg border border-emerald-200 bg-emerald-50">
                <div className="text-sm text-emerald-600 mb-2">Approval Rate</div>
                <div className="text-2xl font-bold text-gray-900">{appStats.acceptedRate}%</div>
                <div className="text-xs text-emerald-600 mt-1">
                  ({statusDistribution.ACCEPTED.count} approved)
                </div>
              </div>
              
              <div className="p-4 rounded-lg border border-red-200 bg-red-50">
                <div className="text-sm text-red-600 mb-2">Rejection Rate</div>
                <div className="text-2xl font-bold text-gray-900">{appStats.rejectedRate}%</div>
                <div className="text-xs text-red-600 mt-1">
                  ({statusDistribution.REJECTED.count} rejected)
                </div>
              </div>
              
              <div className="p-4 rounded-lg border border-amber-200 bg-amber-50">
                <div className="text-sm text-amber-600 mb-2">In Review</div>
                <div className="text-2xl font-bold text-gray-900">{statusDistribution.REVIEWED.count}</div>
                <div className="text-xs text-amber-600 mt-1">
                  {appStats.reviewRate}% of total
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-sky-50 rounded-lg border border-sky-200">
              <div className="flex items-center gap-3">
                <Filter className="w-5 h-5 text-sky-600" />
                <div>
                  <p className="font-medium text-gray-800">Application Insights</p>
                  <p className="text-sm text-gray-600">
                    {applications.length > 0 
                      ? `You have ${statusDistribution.PENDING.count} applications pending review and ${statusDistribution.SUBMITTED.count} newly submitted`
                      : 'Start receiving applications by posting jobs'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Applications */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-sky-600" />
                  Recent Applications
                </h3>
                <p className="text-gray-500 text-sm mt-1">Latest application activity</p>
              </div>
            </div>
            
            <div className="space-y-4">
              {recentApps.map((app, index) => {
                const status = app?.status?.toUpperCase();
                const displayStatus = status === "APPROVED" || status === "ACCEPTED" ? "ACCEPTED" : status;
                
                const statusColors = {
                  SUBMITTED: "bg-blue-100 text-blue-700",
                  REVIEWED: "bg-amber-100 text-amber-700",
                  REJECTED: "bg-red-100 text-red-700",
                  ACCEPTED: "bg-emerald-100 text-emerald-700",
                  PENDING: "bg-gray-100 text-gray-700"
                };
                
                const statusLabels = {
                  SUBMITTED: "Submitted",
                  REVIEWED: "Reviewed",
                  REJECTED: "Rejected",
                  ACCEPTED: "Approved",
                  PENDING: "Pending"
                };
                
                return (
                  <div 
                    key={app.id || index}
                    className="p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-800 truncate">
                        {app.jobTitle || "Job Application"}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${statusColors[displayStatus] || statusColors.PENDING}`}>
                        {statusLabels[displayStatus] || "Unknown"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">
                      {app.applicantName || "Applicant"}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "Recently"}
                    </p>
                  </div>
                );
              })}
              
              {recentApps.length === 0 && (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No recent applications</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Application Status Summary with Mini Bars */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Application Status Overview</h3>
              <p className="text-gray-500 text-sm mt-1">Quick overview with visual indicators</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {Object.entries(statusDistribution).map(([status, data]) => (
              <div 
                key={status} 
                className="p-5 rounded-xl border border-gray-200 hover:shadow-md transition-all"
              >
                <div className="flex flex-col items-center text-center">
                  {/* Status icon and label */}
                  <div className="mb-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${data.color.replace('bg-', 'bg-opacity-10')}`}>
                      <div className={`w-8 h-8 rounded-full ${data.color} flex items-center justify-center`}>
                        <span className="text-white font-bold text-sm">
                          {data.count > 99 ? "99+" : data.count}
                        </span>
                      </div>
                    </div>
                    <div className="font-medium text-gray-800">{data.label}</div>
                  </div>
                  
                  {/* Mini progress bar */}
                  <div className="w-full">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${data.color} rounded-full`}
                        style={{ width: `${applications.length > 0 ? (data.count / applications.length) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {applications.length > 0 ? ((data.count / applications.length) * 100).toFixed(1) : 0}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {applications.length > 0 && (
            <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">Total Applications Analyzed</p>
                  <p className="text-sm text-gray-600">All recruitment activity in one view</p>
                </div>
                <div className="text-2xl font-bold text-gray-900">{applications.length}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Custom CSS for bar chart animations */}
      <style>{`
        @keyframes bar-fill {
          from { width: 0%; }
          to { width: var(--bar-width); }
        }
        .bar-fill-animation {
          animation: bar-fill 1s ease-out forwards;
        }
      `}</style>
    </div>
  );
}