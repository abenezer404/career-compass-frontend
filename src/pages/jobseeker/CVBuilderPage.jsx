// src/pages/CVBuilderPage.jsx
import { useState, useEffect, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import client from "../../api/Client";
import {
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  Briefcase,
  Calendar,
  Upload,
  Download,
  Trash2,
  Plus,
  X,
  Eye,
  Save,
  File,
  Award,
  GraduationCap,
  Users,
  Globe,
  Github,
  Linkedin,
  Sparkles,
  ChevronDown,
  ChevronUp,
  LayoutTemplate, // Use LayoutTemplate instead of Template
  FolderOpen,
  FileCode,
} from "lucide-react";

let method = "post";

export default function CVBuilderPage() {
  const cvRef = useRef();
  const fileInputRef = useRef();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
    experiences: [],
    education: [],
    skills: [],
    languages: [],
    linkedin: "",
    github: "",
    website: "",
  });

  const [files, setFiles] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [activeSection, setActiveSection] = useState("personal");
  const [showPreview, setShowPreview] = useState(false);

  // Modal state for delete confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);

  // --- Fetch profile + files + templates ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch CV profile and files
        const cvRes = await client.get("/api/cv/builder/me");
        if (cvRes.data.profile) {
          method = "put";
          setForm({
            fullName: cvRes.data.profile.fullName || "",
            email: cvRes.data.profile.email || "",
            phone: cvRes.data.profile.phone || "",
            location: cvRes.data.profile.location || "",
            summary: cvRes.data.profile.summary || "",
            experiences: cvRes.data.profile.experiences
              ? JSON.parse(cvRes.data.profile.experiences)
              : [],
            education: cvRes.data.profile.education
              ? JSON.parse(cvRes.data.profile.education)
              : [],
            skills: cvRes.data.profile.skills
              ? JSON.parse(cvRes.data.profile.skills)
              : [],
            languages: cvRes.data.profile.languages
              ? JSON.parse(cvRes.data.profile.languages)
              : [],
            linkedin: cvRes.data.profile.linkedin || "",
            github: cvRes.data.profile.github || "",
            website: cvRes.data.profile.website || "",
          });
        } else {
          method = "post";
        }
        if (cvRes.data.files) setFiles(cvRes.data.files);

        // Fetch templates from admin
        const templatesRes = await client.get("/api/cv/templates");
        setTemplates(templatesRes.data);
        if (templatesRes.data.length > 0) {
          setSelectedTemplate(templatesRes.data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch CV data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- Save/Update profile ---
  const saveProfile = async () => {
    try {
      const url =
        method === "post" ? "/api/cv/profile/me" : "/api/cv/profile/me";

      const data = {
        ...form,
        experiences: JSON.stringify(form.experiences),
        education: JSON.stringify(form.education),
        skills: JSON.stringify(form.skills),
        languages: JSON.stringify(form.languages),
      };

      await client[method](url, data);
      method = "put"; // Switch to PUT for future updates

      // Show success message
      const message = document.createElement("div");
      message.className =
        "fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in";
      message.textContent =
        method === "post"
          ? "Profile created successfully!"
          : "Profile updated successfully!";
      document.body.appendChild(message);
      setTimeout(() => message.remove(), 3000);
    } catch (err) {
      console.error("Failed to save profile", err);
      alert("Failed to save profile. Please try again.");
    }
  };

  // --- PDF Download ---
  const downloadPDF = async () => {
    try {
      // Show loading state
      const loadingMessage = document.createElement("div");
      loadingMessage.className =
        "fixed top-4 right-4 bg-sky-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in";
      loadingMessage.textContent = "Generating PDF...";
      document.body.appendChild(loadingMessage);

      const element = cvRef.current;

      if (!element) {
        throw new Error("CV preview element not found");
      }

      // Clone the element to modify styles without affecting the original
      const clone = element.cloneNode(true);

      // Remove problematic CSS classes that might contain oklch()
      clone.querySelectorAll("*").forEach((el) => {
        // Remove Tailwind classes that might use oklch
        const classList = Array.from(el.classList);
        classList.forEach((className) => {
          // Remove classes with color utilities that might use oklch
          if (
            className.includes("sky-") ||
            className.includes("emerald-") ||
            className.includes("blue-") ||
            className.includes("purple-") ||
            className.includes("red-") ||
            className.includes("yellow-") ||
            className.includes("green-") ||
            className.includes("indigo-") ||
            className.includes("pink-") ||
            className.includes("gray-")
          ) {
            el.classList.remove(className);
          }
        });

        // Set inline styles for colors instead
        if (el.classList.contains("bg-sky-50")) {
          el.style.backgroundColor = "#f0f9ff";
          el.classList.remove("bg-sky-50");
        }
        if (el.classList.contains("bg-sky-100")) {
          el.style.backgroundColor = "#e0f2fe";
          el.classList.remove("bg-sky-100");
        }
        if (el.classList.contains("bg-sky-600")) {
          el.style.backgroundColor = "#0284c7";
          el.classList.remove("bg-sky-600");
        }
        if (el.classList.contains("text-sky-600")) {
          el.style.color = "#0284c7";
          el.classList.remove("text-sky-600");
        }
        if (el.classList.contains("text-sky-700")) {
          el.style.color = "#0369a1";
          el.classList.remove("text-sky-700");
        }
        if (el.classList.contains("text-gray-900")) {
          el.style.color = "#111827";
          el.classList.remove("text-gray-900");
        }
        if (el.classList.contains("text-gray-600")) {
          el.style.color = "#4b5563";
          el.classList.remove("text-gray-600");
        }
        if (el.classList.contains("text-gray-500")) {
          el.style.color = "#6b7280";
          el.classList.remove("text-gray-500");
        }
        if (el.classList.contains("border-sky-200")) {
          el.style.borderColor = "#bae6fd";
          el.classList.remove("border-sky-200");
        }
        if (el.classList.contains("border-gray-200")) {
          el.style.borderColor = "#e5e7eb";
          el.classList.remove("border-gray-200");
        }
      });

      // Create a temporary container for the clone
      const tempContainer = document.createElement("div");
      tempContainer.style.position = "fixed";
      tempContainer.style.left = "-9999px";
      tempContainer.style.top = "-9999px";
      tempContainer.style.width = "210mm"; // A4 width
      tempContainer.style.backgroundColor = "#ffffff";
      tempContainer.appendChild(clone);
      document.body.appendChild(tempContainer);

      // Generate canvas with simplified styles
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        onclone: (document) => {
          // Further simplify styles in the cloned document
          const styles = document.querySelectorAll("style");
          styles.forEach((style) => style.remove());
        },
      });

      // Clean up temporary container
      document.body.removeChild(tempContainer);

      // Create PDF
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const pageHeight = 295;

      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(canvas, "PNG", 0, position, imgWidth, imgHeight, "", "FAST");
      heightLeft -= pageHeight;

      // Add additional pages if needed
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(
          canvas,
          "PNG",
          0,
          position,
          imgWidth,
          imgHeight,
          "",
          "FAST"
        );
        heightLeft -= pageHeight;
      }

      // Generate filename
      const fileName = form.fullName
        ? `${form.fullName.replace(/\s+/g, "_")}_CV.pdf`
        : "My_CV.pdf";

      // Save PDF
      pdf.save(fileName);

      // Remove loading message
      loadingMessage.remove();

      // Show success message
      const successMessage = document.createElement("div");
      successMessage.className =
        "fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in";
      successMessage.textContent = "PDF downloaded successfully!";
      document.body.appendChild(successMessage);
      setTimeout(() => successMessage.remove(), 3000);
    } catch (error) {
      console.error("Error generating PDF:", error);

      // Clean up
      const tempContainer = document.querySelector('[style*="-9999px"]');
      if (tempContainer) document.body.removeChild(tempContainer);

      const loadingMessages = document.querySelectorAll(
        '[class*="bg-sky-500"]'
      );
      loadingMessages.forEach((msg) => msg.remove());

      // Show error message with specific guidance
      const errorMessage = document.createElement("div");
      errorMessage.className =
        "fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in";

      if (error.message.includes("oklch")) {
        errorMessage.textContent =
          "Please use simpler color styles in your CV preview";
      } else {
        errorMessage.textContent = "Failed to generate PDF. Please try again.";
      }

      document.body.appendChild(errorMessage);
      setTimeout(() => errorMessage.remove(), 3000);
    }
  };

  // --- Download uploaded CV file ---
  const downloadCVFile = (file) => {
    // Create a temporary anchor element
    const link = document.createElement("a");
    link.href = `/api/cv/file/${file.id}/download`;
    link.download = file.filename || "cv_document";

    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Download template ---
  // Replace the existing downloadTemplate function with this:

  // --- Download template with proper file download ---
  const downloadTemplate = async (template) => {
  try {
    console.log('Downloading:', template.name);
    
    // Use your authenticated client instead of fetch
    const response = await client.get(`/api/cv/templates/${template.id}/download`, {
      responseType: 'blob', // Important for binary data
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    
    // Create download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${template.name.replace(/\s+/g, '-').toLowerCase()}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
  } catch (err) {
    console.error('Full error:', {
      message: err.message,
      status: err.response?.status,
      data: err.response?.data
    });
    
    // Check if it's an auth error
    if (err.response?.status === 401 || err.response?.status === 403) {
      setError("Please log in to download templates");
      // Optionally redirect to login
      // window.location.href = '/login';
    } else {
      setError("Download failed: " + (err.response?.data?.message || err.message));
    }
  }
};

  // --- Experience management ---
  const updateExperience = (id, field, value) => {
    setForm((prev) => ({
      ...prev,
      experiences: prev.experiences.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const addExperience = () => {
    setForm((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: Date.now(),
          title: "",
          company: "",
          location: "",
          from: "",
          to: "",
          description: "",
          current: false,
        },
      ],
    }));
  };

  const removeExperience = (id) => {
    setForm((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((exp) => exp.id !== id),
    }));
  };

  // --- Education management ---
  const updateEducation = (id, field, value) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const addEducation = () => {
    setForm((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: Date.now(),
          degree: "",
          institution: "",
          location: "",
          year: "",
          description: "",
        },
      ],
    }));
  };

  const removeEducation = (id) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
    }));
  };

  // --- Skills management ---
  const updateSkill = (index, value) => {
    setForm((prev) => {
      const newSkills = [...prev.skills];
      newSkills[index] = value;
      return { ...prev, skills: newSkills };
    });
  };

  const addSkill = () => {
    setForm((prev) => ({
      ...prev,
      skills: [...prev.skills, ""],
    }));
  };

  const removeSkill = (index) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  // --- Languages management ---
  const updateLanguage = (index, value) => {
    setForm((prev) => {
      const newLanguages = [...prev.languages];
      newLanguages[index] = value;
      return { ...prev, languages: newLanguages };
    });
  };

  const addLanguage = () => {
    setForm((prev) => ({
      ...prev,
      languages: [...prev.languages, ""],
    }));
  };

  const removeLanguage = (index) => {
    setForm((prev) => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index),
    }));
  };

  // --- File Upload ---
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowedTypes.includes(file.type)) {
      alert("Please upload PDF or Word documents only.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await client.post("/api/cv/file/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFiles((prev) => [...prev, res.data]);

      // Show success message
      const message = document.createElement("div");
      message.className =
        "fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in";
      message.textContent = "CV uploaded successfully!";
      document.body.appendChild(message);
      setTimeout(() => message.remove(), 3000);
    } catch (err) {
      console.error("Failed to upload file", err);
      alert("Failed to upload file. Please try again.");
    }
  };

  // --- File Delete with Modal ---
  const confirmDeleteFile = (file) => {
    setFileToDelete(file);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!fileToDelete) return;
    try {
      await client.delete(`/api/cv/file/${fileToDelete.id}`);
      setFiles((prev) => prev.filter((f) => f.id !== fileToDelete.id));

      // Show success message
      const message = document.createElement("div");
      message.className =
        "fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in";
      message.textContent = "File deleted successfully!";
      document.body.appendChild(message);
      setTimeout(() => message.remove(), 3000);
    } catch (err) {
      console.error("Failed to delete file", err);
      alert("Failed to delete file. Please try again.");
    } finally {
      setShowDeleteModal(false);
      setFileToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setFileToDelete(null);
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-sky-200 border-t-sky-600 mb-4"></div>
          <p className="text-gray-600">Loading your CV builder...</p>
        </div>
      </div>
    );
  }

  const sections = [
    { id: "personal", label: "Personal Info", icon: User },
    { id: "summary", label: "Summary", icon: FileText },
    { id: "experience", label: "Experience", icon: Briefcase },
    { id: "education", label: "Education", icon: GraduationCap },
    { id: "skills", label: "Skills", icon: Award },
    { id: "languages", label: "Languages", icon: Globe },
    { id: "social", label: "Social Links", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-white">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-sky-100 flex items-center justify-center">
                <FileText size={24} className="text-sky-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">CV Builder</h1>
                <p className="text-gray-600 mt-1">
                  Create, manage, and download your professional CV
                </p>
              </div>
            </div>

            <button
              onClick={saveProfile}
              className="flex items-center gap-2 px-6 py-3 bg-sky-600 text-white rounded-xl hover:bg-sky-700 transition-colors"
            >
              <Save size={18} />
              {method === "post" ? "Create Profile" : "Update Profile"}
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                  <FileText size={18} className="text-sky-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Uploaded CVs</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {files.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <LayoutTemplate size={18} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Templates</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {templates.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Briefcase size={18} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Experiences</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {form.experiences.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                  <Award size={18} className="text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Skills</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {form.skills.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 ">
          {/* Left Column - Form Builder */}
          <div className="lg:col-span-2 space-y-6">
            {/* Navigation Tabs */}
            <div className="bg-white rounded-2xl border border-gray-200 p-2">
              <div className="flex flex-wrap gap-2">
                {sections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-colors ${
                        activeSection === section.id
                          ? "bg-sky-50 text-sky-600 border border-sky-200"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <Icon size={16} />
                      <span className="font-medium">{section.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form Sections */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="p-6">
                {/* Personal Info */}
                {activeSection === "personal" && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                        <User size={20} className="text-sky-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">
                          Personal Information
                        </h3>
                        <p className="text-gray-600">
                          Enter your basic contact details
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={form.fullName}
                          onChange={(e) =>
                            setForm({ ...form, fullName: e.target.value })
                          }
                          placeholder="John Doe"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) =>
                            setForm({ ...form, email: e.target.value })
                          }
                          placeholder="john@example.com"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) =>
                            setForm({ ...form, phone: e.target.value })
                          }
                          placeholder="+1 (555) 123-4567"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Location
                        </label>
                        <input
                          type="text"
                          value={form.location}
                          onChange={(e) =>
                            setForm({ ...form, location: e.target.value })
                          }
                          placeholder="City, Country"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Summary */}
                {activeSection === "summary" && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                        <FileText size={20} className="text-sky-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">
                          Professional Summary
                        </h3>
                        <p className="text-gray-600">
                          Write a brief overview of your professional background
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Summary
                      </label>
                      <textarea
                        value={form.summary}
                        onChange={(e) =>
                          setForm({ ...form, summary: e.target.value })
                        }
                        placeholder="Experienced professional with expertise in..."
                        rows={6}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent resize-none"
                      />
                    </div>
                  </div>
                )}

                {/* Experience */}
                {activeSection === "experience" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                          <Briefcase size={20} className="text-sky-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900">
                            Work Experience
                          </h3>
                          <p className="text-gray-600">
                            Add your professional work history
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={addExperience}
                        className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                      >
                        <Plus size={16} />
                        Add Experience
                      </button>
                    </div>

                    <div className="space-y-6">
                      {form.experiences.map((exp, index) => (
                        <div
                          key={exp.id}
                          className="border border-gray-200 rounded-xl p-5"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-medium text-gray-900">
                              Experience #{index + 1}
                            </h4>
                            <button
                              onClick={() => removeExperience(exp.id)}
                              className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">
                                Job Title
                              </label>
                              <input
                                type="text"
                                value={exp.title}
                                onChange={(e) =>
                                  updateExperience(
                                    exp.id,
                                    "title",
                                    e.target.value
                                  )
                                }
                                placeholder="Senior Developer"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">
                                Company
                              </label>
                              <input
                                type="text"
                                value={exp.company}
                                onChange={(e) =>
                                  updateExperience(
                                    exp.id,
                                    "company",
                                    e.target.value
                                  )
                                }
                                placeholder="Tech Corp Inc."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">
                                Location
                              </label>
                              <input
                                type="text"
                                value={exp.location}
                                onChange={(e) =>
                                  updateExperience(
                                    exp.id,
                                    "location",
                                    e.target.value
                                  )
                                }
                                placeholder="Remote"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-sm text-gray-600 mb-1">
                                  From
                                </label>
                                <input
                                  type="month"
                                  value={exp.from}
                                  onChange={(e) =>
                                    updateExperience(
                                      exp.id,
                                      "from",
                                      e.target.value
                                    )
                                  }
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                              </div>
                              <div>
                                <label className="block text-sm text-gray-600 mb-1">
                                  To
                                </label>
                                <input
                                  type="month"
                                  value={exp.current ? "" : exp.to}
                                  onChange={(e) =>
                                    updateExperience(
                                      exp.id,
                                      "to",
                                      e.target.value
                                    )
                                  }
                                  disabled={exp.current}
                                  placeholder={exp.current ? "Present" : ""}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {form.experiences.length === 0 && (
                        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                          <Briefcase
                            size={48}
                            className="mx-auto text-gray-400 mb-4"
                          />
                          <p className="text-gray-600 mb-4">
                            No work experience added yet
                          </p>
                          <button
                            onClick={addExperience}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                          >
                            <Plus size={16} />
                            Add Your First Experience
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Education */}
                {activeSection === "education" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                          <GraduationCap size={20} className="text-sky-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900">
                            Education
                          </h3>
                          <p className="text-gray-600">
                            Add your academic qualifications
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={addEducation}
                        className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                      >
                        <Plus size={16} />
                        Add Education
                      </button>
                    </div>

                    <div className="space-y-6">
                      {form.education.map((edu, index) => (
                        <div
                          key={edu.id}
                          className="border border-gray-200 rounded-xl p-5"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-medium text-gray-900">
                              Education #{index + 1}
                            </h4>
                            <button
                              onClick={() => removeEducation(edu.id)}
                              className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">
                                Degree
                              </label>
                              <input
                                type="text"
                                value={edu.degree}
                                onChange={(e) =>
                                  updateEducation(
                                    edu.id,
                                    "degree",
                                    e.target.value
                                  )
                                }
                                placeholder="Bachelor of Science"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">
                                Institution
                              </label>
                              <input
                                type="text"
                                value={edu.institution}
                                onChange={(e) =>
                                  updateEducation(
                                    edu.id,
                                    "institution",
                                    e.target.value
                                  )
                                }
                                placeholder="University Name"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">
                                Year
                              </label>
                              <input
                                type="text"
                                value={edu.year}
                                onChange={(e) =>
                                  updateEducation(
                                    edu.id,
                                    "year",
                                    e.target.value
                                  )
                                }
                                placeholder="2020"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">
                                Location
                              </label>
                              <input
                                type="text"
                                value={edu.location}
                                onChange={(e) =>
                                  updateEducation(
                                    edu.id,
                                    "location",
                                    e.target.value
                                  )
                                }
                                placeholder="City, Country"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                              />
                            </div>
                          </div>
                        </div>
                      ))}

                      {form.education.length === 0 && (
                        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                          <GraduationCap
                            size={48}
                            className="mx-auto text-gray-400 mb-4"
                          />
                          <p className="text-gray-600 mb-4">
                            No education details added yet
                          </p>
                          <button
                            onClick={addEducation}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                          >
                            <Plus size={16} />
                            Add Education
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Skills */}
                {activeSection === "skills" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                          <Award size={20} className="text-sky-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900">
                            Skills
                          </h3>
                          <p className="text-gray-600">
                            Add your technical and professional skills
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={addSkill}
                        className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                      >
                        <Plus size={16} />
                        Add Skill
                      </button>
                    </div>

                    <div className="space-y-4">
                      {form.skills.map((skill, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <input
                            type="text"
                            value={skill}
                            onChange={(e) => updateSkill(index, e.target.value)}
                            placeholder="JavaScript, React, Node.js"
                            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg"
                          />
                          <button
                            onClick={() => removeSkill(index)}
                            className="p-2.5 text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}

                      {form.skills.length === 0 && (
                        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                          <Award
                            size={48}
                            className="mx-auto text-gray-400 mb-4"
                          />
                          <p className="text-gray-600 mb-4">
                            No skills added yet
                          </p>
                          <button
                            onClick={addSkill}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                          >
                            <Plus size={16} />
                            Add Your First Skill
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Social Links */}
                {activeSection === "social" && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                        <Users size={20} className="text-sky-600" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">
                          Social Links
                        </h3>
                        <p className="text-gray-600">
                          Add your professional social profiles
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                          <Linkedin size={18} className="text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm text-gray-600 mb-1">
                            LinkedIn Profile
                          </label>
                          <input
                            type="url"
                            value={form.linkedin}
                            onChange={(e) =>
                              setForm({ ...form, linkedin: e.target.value })
                            }
                            placeholder="https://linkedin.com/in/username"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                          <Github size={18} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm text-gray-600 mb-1">
                            GitHub Profile
                          </label>
                          <input
                            type="url"
                            value={form.github}
                            onChange={(e) =>
                              setForm({ ...form, github: e.target.value })
                            }
                            placeholder="https://github.com/username"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                          <Globe size={18} className="text-purple-600" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm text-gray-600 mb-1">
                            Personal Website
                          </label>
                          <input
                            type="url"
                            value={form.website}
                            onChange={(e) =>
                              setForm({ ...form, website: e.target.value })
                            }
                            placeholder="https://yourwebsite.com"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Preview & Files */}
          <div className="space-y-6">
            {/* Preview Toggle */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                    <Eye size={20} className="text-sky-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Live Preview
                    </h3>
                    <p className="text-sm text-gray-600">
                      See how your CV looks
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-sky-600 transition-colors"
                >
                  {showPreview ? (
                    <ChevronUp size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                  {showPreview ? "Hide Preview" : "Show Preview"}
                </button>
              </div>

              <button
                onClick={downloadPDF}
                className="w-full px-4 py-3 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors flex items-center justify-center gap-2"
              >
                <Download size={16} />
                Download as PDF
              </button>
            </div>

            {/* CV Preview */}
            {showPreview && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div ref={cvRef} className="p-8 bg-white">
                  {/* CV Header */}
                  <div className="border-b-2 border-sky-100 pb-6 mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      {form.fullName || "Your Name"}
                    </h1>
                    <div className="flex flex-wrap gap-4 text-gray-600">
                      {form.email && (
                        <span className="flex items-center gap-1.5">
                          <Mail size={14} />
                          {form.email}
                        </span>
                      )}
                      {form.phone && (
                        <span className="flex items-center gap-1.5">
                          <Phone size={14} />
                          {form.phone}
                        </span>
                      )}
                      {form.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin size={14} />
                          {form.location}
                        </span>
                      )}
                      {form.linkedin && (
                        <span className="flex items-center gap-1.5">
                          <Linkedin size={14} />
                          LinkedIn
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Summary */}
                  {form.summary && (
                    <div className="mb-6">
                      <h2 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <FileText size={18} className="text-sky-600" />
                        Professional Summary
                      </h2>
                      <p className="text-gray-600 leading-relaxed">
                        {form.summary}
                      </p>
                    </div>
                  )}

                  {/* Experience */}
                  {form.experiences.length > 0 && (
                    <div className="mb-6">
                      <h2 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Briefcase size={18} className="text-sky-600" />
                        Work Experience
                      </h2>
                      <div className="space-y-4">
                        {form.experiences.map((exp) => (
                          <div
                            key={exp.id}
                            className="border-l-2 border-sky-200 pl-4"
                          >
                            <h3 className="font-semibold text-gray-900">
                              {exp.title}
                            </h3>
                            <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                              <span className="font-medium">{exp.company}</span>
                              {exp.location && <span>• {exp.location}</span>}
                            </div>
                            <div className="text-sm text-gray-500 mb-2">
                              {exp.from} – {exp.current ? "Present" : exp.to}
                            </div>
                            {exp.description && (
                              <p className="text-gray-600 text-sm">
                                {exp.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Education */}
                  {form.education.length > 0 && (
                    <div className="mb-6">
                      <h2 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <GraduationCap size={18} className="text-sky-600" />
                        Education
                      </h2>
                      <div className="space-y-3">
                        {form.education.map((edu) => (
                          <div key={edu.id}>
                            <h3 className="font-semibold text-gray-900">
                              {edu.degree}
                            </h3>
                            <div className="text-gray-600 text-sm">
                              {edu.institution} • {edu.year}
                            </div>
                            {edu.location && (
                              <div className="text-gray-500 text-sm">
                                {edu.location}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Skills */}
                  {form.skills.length > 0 && (
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Award size={18} className="text-sky-600" />
                        Skills
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {form.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1.5 bg-sky-50 text-sky-700 rounded-full text-sm font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Uploaded Files */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                  <Upload size={20} className="text-sky-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Uploaded CV Files
                  </h3>
                  <p className="text-sm text-gray-600">
                    Manage your CV documents
                  </p>
                </div>
              </div>

              {/* Upload Button */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center mb-6 cursor-pointer hover:border-sky-300 transition-colors"
              >
                <div className="w-12 h-12 mx-auto rounded-full bg-sky-50 flex items-center justify-center mb-4">
                  <Upload size={20} className="text-sky-600" />
                </div>
                <p className="text-gray-600 mb-2">Click to upload CV file</p>
                <p className="text-sm text-gray-500">
                  PDF or Word documents only
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                />
              </div>

              {/* Files List */}
              <div className="space-y-3">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center">
                        <FileText size={14} className="text-sky-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {file.filename}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(file.uploadedAt)} • {file.contentType}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => downloadCVFile(file)}
                        className="p-1.5 text-gray-400 hover:text-sky-600 transition-colors"
                        title="Download"
                      >
                        <Download size={14} />
                      </button>
                      <button
                        onClick={() => confirmDeleteFile(file)}
                        className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}

                {files.length === 0 && (
                  <div className="text-center py-8">
                    <FileText
                      size={32}
                      className="mx-auto text-gray-400 mb-3"
                    />
                    <p className="text-gray-600">No files uploaded yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Templates */}
            {templates.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <LayoutTemplate size={20} className="text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      CV Templates
                    </h3>
                    <p className="text-sm text-gray-600">
                      Professional templates by admin
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      className="border border-gray-200 rounded-xl p-4 hover:border-sky-300 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
                            <Sparkles size={16} className="text-sky-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">
                              {template.name}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {template.category}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => downloadTemplate(template)}
                          className="px-3 py-1.5 bg-sky-600 text-white rounded-lg text-sm hover:bg-sky-700 transition-colors flex items-center gap-2"
                        >
                          <Download size={14} />
                          Download
                        </button>
                      </div>
                      <p className="text-sm text-gray-600">
                        {template.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                <Trash2 size={20} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Confirm Delete
                </h3>
                <p className="text-sm text-gray-600">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-900">
                {fileToDelete?.filename}
              </span>
              ?
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleCancelDelete}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animation for success messages */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
