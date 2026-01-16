import { useState, useEffect } from "react";
import Lottie from "lottie-react";
import client from "../../api/Client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import "../../index.css";

// Import animations (you'll need to download these JSON files from Lottie)
import workingAnimation from "../../animations/working-man.json";
import celebrateAnimation from "../../animations/celebrate.json";

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "JOB_SEEKER", // always default
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();

  // Password strength states
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    level: "weak", // weak, medium, strong
    criteria: {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      specialChar: false,
    },
  });

  // Email validation state
  const [emailValidation, setEmailValidation] = useState({
    isValid: false,
    hasGmail: false,
    message: "",
  });

  // Animation state
  const [showAnimation, setShowAnimation] = useState(false);

  // Check password strength
  const checkPasswordStrength = (password) => {
    const criteria = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    // Calculate score
    const score = Object.values(criteria).filter(Boolean).length;
    
    // Determine level
    let level = "weak";
    if (score >= 4) level = "strong";
    else if (score >= 3) level = "medium";
    
    setPasswordStrength({
      score,
      level,
      criteria,
    });
  };

  // Check email validation
  const checkEmailValidation = (email) => {
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const hasGmail = email.endsWith('@gmail.com');
    
    let message = "";
    if (email && !isValidEmail) {
      message = "Please enter a valid email address";
    } else if (email && !hasGmail) {
      message = "Currently, only @gmail.com addresses are supported";
    }
    
    setEmailValidation({
      isValid: isValidEmail && hasGmail,
      hasGmail,
      message: message,
    });
  };

  // Update validation on form changes
  useEffect(() => {
    if (form.password) {
      checkPasswordStrength(form.password);
      // Show animation when user starts typing password
      setShowAnimation(true);
    } else {
      setShowAnimation(false);
    }
  }, [form.password]);

  useEffect(() => {
    if (form.email) {
      checkEmailValidation(form.email);
    } else {
      setEmailValidation({
        isValid: false,
        hasGmail: false,
        message: "",
      });
    }
  }, [form.email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Validate email before submission
    if (form.email && !emailValidation.isValid) {
      setError("Please use a valid @gmail.com email address");
      return;
    }
    
    // Validate password strength
    if (form.password && passwordStrength.score < 3) {
      setError("Please use a stronger password (minimum medium strength)");
      return;
    }
    
    setIsLoading(true);

    try {
      await client.post("/api/auth/register", form);
      // Auto login after register
      const res = await client.post("/api/auth/login", {
        email: form.email,
        password: form.password,
      });
      login(res.data.token, res.data.role, form.email);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  // Get password strength color
  const getStrengthColor = (level) => {
    switch(level) {
      case "weak": return "bg-red-500";
      case "medium": return "bg-yellow-500";
      case "strong": return "bg-green-500";
      default: return "bg-gray-300";
    }
  };

  // Get password strength text
  const getStrengthText = (level) => {
    switch(level) {
      case "weak": return "Weak password";
      case "medium": return "Medium password";
      case "strong": return "Strong password";
      default: return "Enter password";
    }
  };

  return (
    <div className="min-h-screen flex bg-linear-to-br from-sky-50 via-white to-sky-50">
      {/* Left Panel - Branding / Animation */}
      <div className="hidden lg:flex lg:w-1/2 bg-sky-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-sky-600 to-sky-700"></div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-sky-400 rounded-full blur-3xl"></div>
        </div>
        
        {/* Conditional rendering: Animation or Branding Content */}
        {showAnimation ? (
          <div className="relative z-10 flex flex-col items-center justify-center w-full px-16">
            <div className="w-full max-w-lg">
              {passwordStrength.level === "strong" ? (
                <>
                  <Lottie 
                    animationData={celebrateAnimation}
                    loop={true}
                    className="w-full h-auto"
                  />
                  <div className="text-center mt-8">
                    <h3 className="text-3xl font-bold text-white mb-3">
                      Excellent! 🎉
                    </h3>
                    <p className="text-sky-100 text-lg">
                      Your password is strong and secure!
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <Lottie 
                    animationData={workingAnimation}
                    loop={true}
                    className="w-full h-auto"
                  />
                  <div className="text-center mt-8">
                    <h3 className="text-2xl font-bold text-white mb-3">
                      Keep Going! 💪
                    </h3>
                    <p className="text-sky-100 text-lg">
                      Create a stronger password to protect your account
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex flex-col justify-center px-16 text-white">
            {/* Logo */}
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                  <svg className="w-7 h-7 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h1 className="text-3xl font-bold tracking-tight">JobConnect</h1>
              </div>
              <h2 className="text-4xl font-bold leading-tight mb-4">
                Start Your Journey<br />to Success
              </h2>
              <p className="text-sky-100 text-lg leading-relaxed">
                Join thousands of professionals who have found their dream careers through our platform.
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-6">
              

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center shrink-0 backdrop-blur-sm">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Professional Network</h3>
                  <p className="text-sky-100">Connect with recruiters and industry leaders</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center shrink-0 backdrop-blur-sm">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Career Resources</h3>
                  <p className="text-sky-100">Access resume templates and interview guides</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Panel - Registration Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 bg-sky-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">JobConnect</h1>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            {/* Header */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Create Your Account
              </h2>
              <p className="text-gray-600">
                Start your journey to finding the perfect career opportunity
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <svg className="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name Field */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    id="fullName"
                    type="text"
                    placeholder="John Doe"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
                    required
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  </div>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@gmail.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent transition-all text-gray-900 placeholder-gray-400 ${
                      form.email ? (
                        emailValidation.isValid 
                          ? "border-green-500 focus:ring-green-500" 
                          : "border-red-300 focus:ring-red-500"
                      ) : "border-gray-300 focus:ring-sky-500"
                    }`}
                    required
                  />
                </div>
                {form.email && !emailValidation.isValid && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {emailValidation.message}
                  </p>
                )}
                {form.email && emailValidation.isValid && (
                  <p className="mt-2 text-sm text-green-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Valid @gmail.com address
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all text-gray-900 placeholder-gray-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition"
                  >
                    {showPassword ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Password Strength Meter */}
                {form.password && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {getStrengthText(passwordStrength.level)}
                      </span>
                      <span className={`text-sm font-semibold ${
                        passwordStrength.level === "weak" ? "text-red-600" :
                        passwordStrength.level === "medium" ? "text-yellow-600" :
                        "text-green-600"
                      }`}>
                        {passwordStrength.level.toUpperCase()}
                      </span>
                    </div>
                    
                    {/* Strength Bar */}
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${getStrengthColor(passwordStrength.level)}`}
                        style={{ 
                          width: `${(passwordStrength.score / 5) * 100}%` 
                        }}
                      ></div>
                    </div>
                    
                    {/* Password Criteria */}
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <div className={`flex items-center gap-2 ${passwordStrength.criteria.length ? 'text-green-600' : 'text-gray-400'}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {passwordStrength.criteria.length ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          )}
                        </svg>
                        <span className="text-xs">At least 8 characters</span>
                      </div>
                      
                      <div className={`flex items-center gap-2 ${passwordStrength.criteria.uppercase ? 'text-green-600' : 'text-gray-400'}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {passwordStrength.criteria.uppercase ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          )}
                        </svg>
                        <span className="text-xs">One uppercase letter</span>
                      </div>
                      
                      <div className={`flex items-center gap-2 ${passwordStrength.criteria.lowercase ? 'text-green-600' : 'text-gray-400'}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {passwordStrength.criteria.lowercase ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          )}
                        </svg>
                        <span className="text-xs">One lowercase letter</span>
                      </div>
                      
                      <div className={`flex items-center gap-2 ${passwordStrength.criteria.number ? 'text-green-600' : 'text-gray-400'}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {passwordStrength.criteria.number ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          )}
                        </svg>
                        <span className="text-xs">One number</span>
                      </div>
                      
                      <div className={`flex items-center gap-2 ${passwordStrength.criteria.specialChar ? 'text-green-600' : 'text-gray-400'}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {passwordStrength.criteria.specialChar ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          )}
                        </svg>
                        <span className="text-xs">One special character</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>


              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-sky-600 text-white py-3 rounded-lg hover:bg-sky-700 transition-all font-semibold shadow-lg shadow-sky-600/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Sign In Link */}
            <div className="mt-8 text-center">
              <p className="text-gray-600">
                Already have an account?{" "}
                <a href="/login" className="font-semibold text-sky-600 hover:text-sky-700 transition">
                  Sign in instead
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
