import { useEffect, useState } from "react";
import client from "../../api/Client";

export default function EmployerAccountPage() {
  const [profile, setProfile] = useState(null);
  const [updateData, setUpdateData] = useState({
    fullName: "",
    email: "",
    currentPassword: "",
    newPassword: ""
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch profile on mount
  useEffect(() => {
    setIsLoading(true);
    client.get("/api/users/me")
      .then(res => {
        setProfile(res.data);
        setUpdateData({
          fullName: res.data.fullName,
          email: res.data.email,
          currentPassword: "",
          newPassword: ""
        });
        setIsLoading(false);
      })
      .catch(() => {
        setError("Failed to load profile");
        setIsLoading(false);
      });
  }, []);

  // Update profile
  const handleUpdate = (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    const payload = {
      ...updateData,
      newPassword: updateData.newPassword?.trim()
        ? updateData.newPassword
        : updateData.currentPassword
    };

    client.put("/api/users/me", payload)
      .then(res => {
        setProfile(res.data);
        setSuccess("Profile updated successfully");
        setError(null);
        // Reset password fields
        setUpdateData(prev => ({ ...prev, currentPassword: "", newPassword: "" }));
        setIsLoading(false);
      })
      .catch(err => {
        const msg = err.response?.data?.message || "Failed to update profile";
        setError(msg);
        setSuccess(null);
        setIsLoading(false);
      });
  };

  // Delete account
  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      setIsLoading(true);
      client.delete("/api/users/me")
        .then(() => {
          localStorage.removeItem("auth");
          window.location.href = "/login";
        })
        .catch(() => {
          setError("Failed to delete account");
          setIsLoading(false);
        });
    }
  };

  return (
    <div className="min-h-screen bg-white w-full">
      {/* Professional Header */}
      <div className="w-full bg-white border-b border-gray-100 px-4 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div className="mb-6 md:mb-0">
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Company Account</h1>
              <p className="text-gray-600">Manage your company profile and settings</p>
            </div>
            
            {profile && (
              <div className="bg-sky-50 border border-sky-100 rounded-lg p-4 min-w-[200px]">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Status</span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${profile.employerApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {profile.employerApproved ? 'Active' : 'Pending Review'}
                  </span>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  {profile.employerApproved ? '✓ Account verified' : 'Awaiting administrator approval'}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 w-full">
        {/* Status Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-emerald-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-sm font-medium text-emerald-800">{success}</p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && !profile && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
          {/* Left Column - Profile & Update Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Overview Card */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
              <div className="px-6 py-5 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">Company Profile</h2>
              </div>
              
              {profile && (
                <div className="p-6">
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-500">Full Name</label>
                        <div className="p-3 bg-gray-50 rounded border border-gray-200">
                          <p className="text-gray-900">{profile.fullName}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-500">Email Address</label>
                        <div className="p-3 bg-gray-50 rounded border border-gray-200">
                          <p className="text-gray-900">{profile.email}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-500">Account Type</label>
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-sky-500 rounded-full mr-2"></div>
                          <p className="text-gray-900">Employer Account</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Update Form Card */}
            <form onSubmit={handleUpdate} className="bg-white border border-gray-200 rounded-lg shadow-sm">
              <div className="px-6 py-5 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">Update Profile</h2>
                <p className="text-sm text-gray-500 mt-1">Modify your account information</p>
              </div>
              
              <div className="p-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Full Name</label>
                      <input
                        type="text"
                        value={updateData.fullName}
                        onChange={e => setUpdateData({ ...updateData, fullName: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                        placeholder="Enter full name"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Email Address</label>
                      <input
                        type="email"
                        value={updateData.email}
                        onChange={e => setUpdateData({ ...updateData, email: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                        placeholder="Enter email address"
                        required
                      />
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-6">
                    <h3 className="text-base font-medium text-gray-900 mb-4">Change Password</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Current Password</label>
                        <input
                          type="password"
                          placeholder="Enter current password"
                          value={updateData.currentPassword}
                          onChange={e => setUpdateData({ ...updateData, currentPassword: e.target.value })}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">New Password</label>
                        <input
                          type="password"
                          placeholder="Enter new password"
                          value={updateData.newPassword}
                          onChange={e => setUpdateData({ ...updateData, newPassword: e.target.value })}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Leave blank to keep current password</p>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-gray-100">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="bg-sky-600 hover:bg-sky-700 text-white font-medium py-2.5 px-6 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <span className="flex items-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Saving...
                        </span>
                      ) : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Account Status Card */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
              <div className="px-6 py-5 border-b border-gray-100">
                <h3 className="font-medium text-gray-900">Account Details</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status</span>
                    {profile && (
                      <span className={`text-sm font-medium ${profile.employerApproved ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {profile.employerApproved ? 'Active' : 'Pending'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Last Updated</span>
                    <span className="text-sm font-medium text-gray-900">Today</span>
                  </div>
                </div>
              </div>
            </div>

           

            {/* Danger Zone Card */}
            <div className="bg-white border border-red-100 rounded-lg shadow-sm">
              <div className="px-6 py-5 border-b border-red-100">
                <h3 className="font-medium text-red-700">Danger Zone</h3>
              </div>
              <div className="p-6">
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Once deleted, your account cannot be recovered. All data will be permanently removed.
                  </p>
                  <button
                    onClick={handleDelete}
                    disabled={isLoading}
                    className="w-full bg-red-50 hover:bg-red-100 text-red-700 font-medium py-2.5 px-4 rounded-lg transition-colors border border-red-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            </div>

            {/* Security Info */}
            <div className="bg-sky-50 border border-sky-100 rounded-lg p-4">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-sky-500 mt-0.5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-gray-900">Your data is secure</p>
                  <p className="text-xs text-gray-600 mt-1">All information is encrypted and protected with industry-standard security measures.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} Company Portal. All rights reserved.
            </p>
            <p className="text-xs text-gray-400 mt-2 md:mt-0">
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
  );
}