// src/pages/SeekerDashboard.jsx
import { useEffect, useState } from "react";
import { getSeekerStats } from "../../api/dashboard";
import client from "../../api/Client.js";

export default function DashboardPage() {
  const [stats, setStats] = useState({ applications: 0, cvFiles: 0 });
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [buttonClicked, setButtonClicked] = useState(false);
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    getSeekerStats().then((res) => setStats(res.data));
    
    // Start button animation on mount
    const timer = setTimeout(() => setIsAnimating(true), 500);
    return () => clearTimeout(timer);
  }, []);

  // Apply to be Employer
  const applyEmployer = async () => {
    setIsLoading(true);
    setButtonClicked(true);
    try {
      const res = await client.post("/api/auth/apply-employer");
      setMessage(res.data);
      // Reset animation state after 2 seconds
      setTimeout(() => setButtonClicked(false), 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to request employer role");
      setButtonClicked(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white w-full max-w-[100vw] overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Header Section */}
        <div className="mb-10">
          <h2 className="text-4xl font-bold text-sky-900 mb-3">Job Seeker Dashboard</h2>
          <p className="text-sky-700 text-lg">Track your job search progress and explore new opportunities</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 w-full">
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-sky-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center mb-4">
              <div className="bg-sky-100 p-3 rounded-full mr-4">
                <svg className="w-8 h-8 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-sky-500 uppercase tracking-wide">Applications</p>
                <p className="text-4xl font-bold text-sky-900 mt-1">{stats.applications}</p>
              </div>
            </div>
            <p className="text-gray-600 mt-4">Total job applications submitted</p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-lg border border-sky-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center mb-4">
              <div className="bg-sky-100 p-3 rounded-full mr-4">
                <svg className="w-8 h-8 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-sky-500 uppercase tracking-wide">CV Files</p>
                <p className="text-4xl font-bold text-sky-900 mt-1">{stats.cvFiles}</p>
              </div>
            </div>
            <p className="text-gray-600 mt-4">Resume versions uploaded</p>
          </div>
        </div>

        {/* Employer Request Section */}
        <div className={`bg-gradient-to-br from-white to-sky-50 p-8 rounded-2xl shadow-xl border-2 ${buttonClicked ? 'border-sky-300' : 'border-sky-100'} transition-all duration-500 w-full relative overflow-hidden`}>
          {/* Animated background effect */}
          <div className={`absolute inset-0 ${isAnimating ? 'animate-pulse' : ''}`} style={{
            background: 'linear-gradient(90deg, rgba(56, 189, 248, 0.05) 0%, rgba(56, 189, 248, 0.1) 50%, rgba(56, 189, 248, 0.05) 100%)',
          }}></div>
          
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex-1">
              <div className="flex items-center mb-4">
                <div className="bg-gradient-to-r from-sky-100 to-sky-50 p-3 rounded-xl mr-4 shadow-sm">
                  <svg className="w-10 h-10 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-sky-900">Ready to Hire Talent?</h3>
                  <p className="text-sky-700 font-medium">Upgrade to Employer Account</p>
                </div>
              </div>
              
              <div className="ml-14">
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-sky-500 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                    </svg>
                    Post unlimited job listings
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-sky-500 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                    </svg>
                    Access to premium talent pool
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-sky-500 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                    </svg>
                    Advanced recruitment tools
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-sky-500 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path>
                    </svg>
                    Admin approval required
                  </li>
                </ul>
                
                <p className="text-gray-600 mt-6 text-sm">
                  Request employer access to start posting jobs. Our admin team will review and approve your application within 24-48 hours.
                </p>
              </div>
            </div>

            {/* Animated Button Section */}
            <div className="flex-shrink-0 w-full lg:w-auto">
              <div className={`relative ${buttonClicked ? 'animate-ping' : ''}`}>
                {/* Glowing ring effect */}
                <div className={`absolute -inset-1 ${isAnimating ? 'animate-pulse' : ''}`} style={{
                  background: 'linear-gradient(45deg, #0ea5e9, #38bdf8, #0ea5e9)',
                  borderRadius: '1rem',
                  opacity: 0.3,
                  filter: 'blur(10px)',
                  animation: isAnimating ? 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' : 'none',
                }}></div>
                
                {/* Pulsing ring effect */}
                <div className={`absolute -inset-2 ${isAnimating ? 'animate-ping' : ''}`} style={{
                  background: 'linear-gradient(45deg, #0ea5e9, #38bdf8)',
                  borderRadius: '1.25rem',
                  opacity: 0.1,
                  animationDelay: '1s',
                  animation: isAnimating ? 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite' : 'none',
                }}></div>
                
                <button
                  onClick={applyEmployer}
                  disabled={isLoading}
                  className={`relative w-full lg:w-64 py-4 px-8 rounded-xl font-bold text-lg shadow-2xl transition-all duration-300 transform ${
                    isLoading 
                      ? 'bg-sky-400 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 hover:shadow-3xl active:scale-95'
                  } ${isAnimating ? 'hover:scale-105' : ''} text-white border-2 border-white`}
                  style={{
                    boxShadow: isAnimating ? '0 0 30px rgba(56, 189, 248, 0.5)' : '0 10px 25px rgba(56, 189, 248, 0.3)',
                  }}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <svg className="w-6 h-6 mr-2 animate-bounce" style={{ animation: isAnimating ? 'bounce 1s infinite' : 'none' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                      </svg>
                      Apply to be Employer
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                      </svg>
                    </div>
                  )}
                </button>
                
                {/* Animated arrow indicator */}
                {!buttonClicked && !isLoading && isAnimating && (
                  <div className="absolute -right-3 -top-3">
                    <div className="relative">
                      <div className="absolute inset-0 bg-sky-500 rounded-full animate-ping opacity-75"></div>
                      <div className="relative bg-sky-500 text-white p-2 rounded-full shadow-lg">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                        </svg>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <p className="text-center text-sm text-gray-500 mt-4 font-medium">
                <span className="inline-block animate-pulse">✨</span> One-click application • Admin review • No fees
              </p>
            </div>
          </div>

          {/* Success Message */}
          {message && (
            <div className={`relative z-10 mt-8 p-4 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 animate-bounce-in ${message.includes('Failed') ? 'bg-red-50 border-red-200' : ''}`}>
              <div className="flex items-center">
                <svg className={`w-6 h-6 mr-3 ${message.includes('Failed') ? 'text-red-500' : 'text-green-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={message.includes('Failed') ? "M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" : "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"}></path>
                </svg>
                <p className={`font-medium ${message.includes('Failed') ? 'text-red-700' : 'text-green-700'}`}>{message}</p>
              </div>
            </div>
          )}
        </div>

        {/* Additional Info Section */}
        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>Need help with your application? Contact our support team for assistance.</p>
        </div>
      </div>

      {/* Add custom keyframes for animations */}
      <style>{`
        @keyframes bounce-in {
          0% {
            opacity: 0;
            transform: scale(0.3);
          }
          50% {
            opacity: 1;
            transform: scale(1.05);
          }
          100% {
            transform: scale(1);
          }
        }
        
        .animate-bounce-in {
          animation: bounce-in 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        /* Custom shadow for 3D effect */
        .shadow-3xl {
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 30px rgba(56, 189, 248, 0.5);
        }
      `}</style>
    </div>
  );
}