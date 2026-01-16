import { useEffect, useState } from "react";
import { getAdminStats } from "../../api/dashboard";
import {
  Users,
  Briefcase,
  FileText,
  Folder,
  TrendingUp,
  Shield,
  RefreshCw,
  Sparkles,
  Settings,
  Database,
  BarChart3,
  Clock
} from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    jobs: 0,
    applications: 0,
    cvFiles: 0,
    lastUpdated: new Date().toISOString(),
    growthRates: {
      users: 0,
      jobs: 0,
      applications: 0,
      cvFiles: 0
    }
  });
  
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // Fetch all stats on mount
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const res = await getAdminStats();
      const apiData = res.data;
      
      // Calculate growth rates based on timeframe
      const calculateGrowthRate = (current, previous) => {
        if (!previous || previous === 0) return 0;
        return ((current - previous) / previous * 100).toFixed(1);
      };

      setStats({
        users: apiData.users || 0,
        jobs: apiData.jobs || 0,
        applications: apiData.applications || 0,
        cvFiles: apiData.cvFiles || 0,
        growthRates: {
          users: calculateGrowthRate(apiData.users, apiData.previousUsers),
          jobs: calculateGrowthRate(apiData.jobs, apiData.previousJobs),
          applications: calculateGrowthRate(apiData.applications, apiData.previousApplications),
          cvFiles: calculateGrowthRate(apiData.cvFiles, apiData.previousCvFiles)
        },
        lastUpdated: new Date().toISOString()
      });
      
      setLastRefresh(new Date());
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const refreshStats = async () => {
    await loadDashboardData();
  };

  // Dynamic stat cards based on actual data
  const statCards = [
    {
      id: 'users',
      title: "Total Users",
      value: stats.users,
      icon: <Users className="w-6 h-6" />,
      color: "sky",
      trend: stats.growthRates.users >= 0 ? "up" : "down"
    },
    {
      id: 'jobs',
      title: "Active Jobs",
      value: stats.jobs,
      icon: <Briefcase className="w-6 h-6" />,
      color: "blue",
      trend: stats.growthRates.jobs >= 0 ? "up" : "down"
    },
    {
      id: 'applications',
      title: "Applications",
      value: stats.applications,
      icon: <FileText className="w-6 h-6" />,
      color: "cyan",
      trend: stats.growthRates.applications >= 0 ? "up" : "down"
    },
    {
      id: 'cvFiles',
      title: "CV Files",
      value: stats.cvFiles,
      icon: <Folder className="w-6 h-6" />,
      color: "indigo",
      trend: stats.growthRates.cvFiles >= 0 ? "up" : "down"
    }
  ];

  // Quick actions with real navigation
  const quickActions = [
    { 
      label: 'Manage Users', 
      icon: <Users className="w-5 h-5" />, 
      path: '/admin/users'
    },
    { 
      label: 'Job Listings', 
      icon: <Briefcase className="w-5 h-5" />, 
      path: '/admin/jobs'
    },
    { 
      label: 'Application Review', 
      icon: <FileText className="w-5 h-5" />, 
      path: '/admin/approve-employers'
    }
  ];

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-sky-500 border-t-transparent animate-spin"></div>
            <Shield className="absolute inset-0 m-auto w-8 h-8 text-sky-500" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            Loading Dashboard
          </h2>
          <p className="text-gray-600">
            Fetching system statistics...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-[100vw] mx-auto p-4 lg:p-6">
        {/* Header Section - Simplified */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                {formatDate(stats.lastUpdated)} • {formatTime(lastRefresh)}
              </p>
            </div>
            
            <button
              onClick={refreshStats}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 
                       transition-colors disabled:opacity-50 text-sm font-medium"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
          </div>
        </div>

        {/* Main Stats Grid - Only core metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
          {statCards.map((card) => (
            <div
              key={card.id}
              className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl bg-${card.color}-50`}>
                    <div className={`text-${card.color}-600`}>
                      {card.icon}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {card.title}
                    </p>
                  </div>
                </div>
                
                {stats.growthRates[card.id] !== 0 && (
                  <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold
                    ${card.trend === 'up' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    <TrendingUp className={`w-3 h-3 ${card.trend === 'down' ? 'rotate-180' : ''}`} />
                    {stats.growthRates[card.id] > 0 ? '+' : ''}{stats.growthRates[card.id]}%
                  </div>
                )}
              </div>

              <div className="text-4xl font-bold text-gray-900 mb-2">
                {card.value.toLocaleString()}
              </div>

              {/* Progress bar showing usage relative to a baseline */}
              <div className="w-full bg-gray-100 rounded-full h-2 mt-4">
                <div 
                  className={`bg-${card.color}-500 h-2 rounded-full transition-all duration-1000`}
                  style={{ 
                    width: `${Math.min(100, (card.value / Math.max(card.value, 1000)) * 100)}%` 
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions Section */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Administrative Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <a
                key={action.label}
                href={action.path}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:border-sky-300 hover:bg-sky-50 
                         transition-all duration-200 group"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="p-3 rounded-xl bg-sky-50 text-sky-600 mb-3 group-hover:bg-sky-100 group-hover:text-sky-700">
                    {action.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-900 group-hover:text-sky-800">
                    {action.label}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Data Summary Section */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Platform Overview</h3>
              <p className="text-gray-600 text-sm">
                Total platform statistics and recent activity across all metrics.
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.users.toLocaleString()}</div>
                <div className="text-xs text-gray-500 mt-1">Users</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.jobs.toLocaleString()}</div>
                <div className="text-xs text-gray-500 mt-1">Jobs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.applications.toLocaleString()}</div>
                <div className="text-xs text-gray-500 mt-1">Applications</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.cvFiles.toLocaleString()}</div>
                <div className="text-xs text-gray-500 mt-1">CV Files</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-sky-600" />
              <p className="text-sm text-gray-600">
                Secure Admin Interface • All data is processed in real-time
              </p>
            </div>
            <p className="text-xs text-gray-500">
              Updated: {formatDate(stats.lastUpdated)} {formatTime(stats.lastUpdated)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}