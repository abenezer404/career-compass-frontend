import { useEffect, useState } from "react";
import client from "../../api/Client";
import jsPDF from 'jspdf';
import {
  FileText,
  Download,
  Eye,
  Search,
  Filter,
  Plus,
  X,
  Save,
  Upload,
  LayoutTemplate as TemplateIcon,
  Star,
  Crown,
  Type,
  Layout,
  Layers,
  Trash2,
  Edit,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Grid,
  List,
  FileUp,
  FileDown
} from "lucide-react";

export default function CVTemplateStudio() {
  const [templates, setTemplates] = useState([]);
  const [filteredTemplates, setFilteredTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("newest");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  
  // Upload state
  const [uploadData, setUploadData] = useState({
    name: "",
    description: "",
    file: null
  });
  
  // Create template state
  const [templateData, setTemplateData] = useState({
    name: "",
    description: "",
    style: {
      primaryColor: "#0EA5E9",
      fontFamily: "Inter",
      layout: "modern"
    }
  });

  // Fetch templates
  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await client.get("/api/cv/templates");
      if (res.data) {
        setTemplates(res.data);
        setFilteredTemplates(res.data);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  // UPLOAD TEMPLATE FILE
  const uploadTemplateFile = async () => {
    try {
      if (!uploadData.name || !uploadData.description || !uploadData.file) {
        setError("Please fill all fields and select a file");
        return;
      }

      const formData = new FormData();
      formData.append('name', uploadData.name);
      formData.append('description', uploadData.description);
      formData.append('file', uploadData.file);

      const res = await client.post("/api/cv/templates", formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Add new template to list
      const newTemplate = {
        ...res.data,
        downloadUrl: res.data.downloadUrl || `/api/cv/templates/${res.data.id}/download`
      };
      
      setTemplates([newTemplate, ...templates]);
      setFilteredTemplates([newTemplate, ...filteredTemplates]);
      setShowUploadModal(false);
      setUploadData({ name: "", description: "", file: null });
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to upload template");
    }
  };

  // CREATE TEMPLATE MANUALLY
const createTemplate = async () => {
  try {
    if (!templateData.name || !templateData.description) {
      setError("Please fill all required fields");
      return;
    }

    // Generate PDF content
    const pdfDoc = new jsPDF();
    
    // Set PDF metadata
    pdfDoc.setProperties({
      title: templateData.name,
      subject: 'CV Template',
      author: 'CV Template Studio',
      keywords: 'cv, template, resume'
    });
    
    // Add content to PDF
    pdfDoc.setFontSize(20);
    pdfDoc.setTextColor(templateData.style.primaryColor || '#0EA5E9');
    pdfDoc.text(templateData.name, 20, 30);
    
    pdfDoc.setFontSize(12);
    pdfDoc.setTextColor(0, 0, 0); // Black text
    pdfDoc.text('CV Template', 20, 45);
    
    // Add description
    pdfDoc.setFontSize(10);
    const splitDescription = pdfDoc.splitTextToSize(templateData.description, 170);
    pdfDoc.text(splitDescription, 20, 60);
    
    // Add style information
    pdfDoc.setFontSize(12);
    pdfDoc.text('Template Style Configuration:', 20, 100);
    
    pdfDoc.setFontSize(10);
    pdfDoc.text(`Primary Color: ${templateData.style.primaryColor}`, 30, 115);
    pdfDoc.text(`Font Family: ${templateData.style.fontFamily}`, 30, 125);
    pdfDoc.text(`Layout: ${templateData.style.layout}`, 30, 135);
    
    // Add generated date
    const now = new Date();
    pdfDoc.setFontSize(8);
    pdfDoc.text(`Generated: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, 20, 180);
    
    // Create PDF blob
    const pdfBlob = pdfDoc.output('blob');
    const pdfFile = new File(
      [pdfBlob], 
      `${templateData.name.replace(/\s+/g, '-').toLowerCase()}.pdf`,
      { type: 'application/pdf' }
    );
    
    // Create FormData
    const formData = new FormData();
    formData.append('name', templateData.name);
    formData.append('description', templateData.description);
    formData.append('style', JSON.stringify(templateData.style));
    formData.append('file', pdfFile);
    formData.append('contentType', 'application/pdf');

    const res = await client.post("/api/cv/templates", formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    // Add new template to list
    const newTemplate = {
      ...res.data,
      downloadUrl: res.data.downloadUrl || `/api/cv/templates/${res.data.id}/download`
    };
    
    setTemplates([newTemplate, ...templates]);
    setFilteredTemplates([newTemplate, ...filteredTemplates]);
    setShowCreateModal(false);
    setTemplateData({
      name: "",
      description: "",
      style: {
        primaryColor: "#0EA5E9",
        fontFamily: "Inter",
        layout: "modern"
      }
    });
    setError(null);
  } catch (err) {
    console.error(err);
    setError(err.response?.data?.message || "Failed to create template");
  }
};

  // DOWNLOAD TEMPLATE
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

  // DELETE TEMPLATE
  const deleteTemplate = async (templateId) => {
    if (!window.confirm("Are you sure you want to delete this template?")) return;
    
    try {
      await client.delete(`/api/cv/templates/${templateId}`);
      setTemplates(templates.filter(t => t.id !== templateId));
      setFilteredTemplates(filteredTemplates.filter(t => t.id !== templateId));
    } catch (err) {
      console.error(err);
      setError("Failed to delete template");
    }
  };

  // Search and filter
  useEffect(() => {
    let filtered = templates.filter(template =>
      template.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
      case "oldest":
        filtered.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
        break;
      case "name":
        filtered.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        break;
    }

    setFilteredTemplates(filtered);
  }, [searchTerm, templates, sortBy]);

  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-blue-200 animate-pulse"></div>
            <div className="absolute inset-4 rounded-full border-4 border-t-sky-500 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
          <h2 className="text-xl font-semibold text-gray-700">Loading Templates</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">CV Template Management</h1>
              <p className="text-gray-600 mt-1">Upload or create professional CV templates</p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <button
                onClick={fetchTemplates}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload Template
              </button>
              
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Template
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-6">
            <div className="bg-sky-50 border border-sky-100 rounded-lg p-4 inline-block">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-sky-600" />
                <span className="text-sm text-sky-700">
                  {templates.length} template{templates.length !== 1 ? 's' : ''} available
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 max-w-3xl">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2.5 border border-gray-300 rounded-lg bg-white text-sm"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === "grid" 
                    ? "bg-sky-100 text-sky-600" 
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === "list" 
                    ? "bg-sky-100 text-sky-600" 
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Templates Display */}
        {filteredTemplates.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Templates Found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm ? "No templates match your search." : "Upload or create your first template."}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload Template
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Template
              </button>
            </div>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-200"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg mb-1">{template.name}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{template.description}</p>
                    </div>
                    <button
                      onClick={() => deleteTemplate(template.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                      <span>Type: {template.contentType?.split('/')[1]?.toUpperCase() || 'PDF'}</span>
                      <span>{formatDate(template.createdAt)}</span>
                    </div>
                    
                    {template.style && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div 
                          className="w-3 h-3 rounded border" 
                          style={{ backgroundColor: template.style.primaryColor || "#0EA5E9" }}
                        />
                        <span>{template.style.layout || "Modern"}</span>
                        <span className="text-gray-400">•</span>
                        <span>{template.style.fontFamily || "Inter"}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    <button
                      onClick={() => downloadTemplate(template)}
                      className="w-full px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download Template
                    </button>
                    
                    <button
                      onClick={() => {
                        setSelectedTemplate(template);
                        setShowPreviewModal(true);
                      }}
                      className="w-full px-4 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // List View
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Template</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredTemplates.map((template) => (
                    <tr key={template.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-900">{template.name}</div>
                          <div className="text-sm text-gray-600 mt-1">{template.description}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-600">
                          {template.contentType?.split('/')[1]?.toUpperCase() || 'PDF'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500">{formatDate(template.createdAt)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => downloadTemplate(template)}
                            className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-lg flex items-center gap-2"
                          >
                            <Download className="w-4 h-4" />
                            Download
                          </button>
                          <button
                            onClick={() => deleteTemplate(template.id)}
                            className="px-3 py-1.5 border border-red-300 hover:bg-red-50 text-red-700 text-sm font-medium rounded-lg flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Upload Template Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Upload CV Template</h2>
                  <button 
                    onClick={() => setShowUploadModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    value={uploadData.name}
                    onChange={(e) => setUploadData({ ...uploadData, name: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                    placeholder="Enter template name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={uploadData.description}
                    onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                    placeholder="Describe the template..."
                    rows="3"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template File *
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                    <div className="space-y-1 text-center">
                      <FileUp className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-sky-600 hover:text-sky-500">
                          <span>Choose a file</span>
                          <input
                            type="file"
                            className="sr-only"
                            onChange={(e) => setUploadData({ ...uploadData, file: e.target.files[0] })}
                            accept=".pdf,.doc,.docx,.json"
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        PDF, DOC, DOCX, or JSON up to 10MB
                      </p>
                      {uploadData.file && (
                        <p className="text-sm text-gray-900 mt-2">
                          Selected: {uploadData.file.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={uploadTemplateFile}
                  className="px-6 py-2 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg flex items-center gap-2"
                >
                  <Upload className="w-5 h-5" />
                  Upload Template
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Template Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Create CV Template</h2>
                  <button 
                    onClick={() => setShowCreateModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    value={templateData.name}
                    onChange={(e) => setTemplateData({ ...templateData, name: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                    placeholder="Enter template name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={templateData.description}
                    onChange={(e) => setTemplateData({ ...templateData, description: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                    placeholder="Describe the template..."
                    rows="3"
                  />
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Template Style</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-2">Primary Color</label>
                      <input
                        type="color"
                        value={templateData.style.primaryColor}
                        onChange={(e) => setTemplateData({
                          ...templateData,
                          style: { ...templateData.style, primaryColor: e.target.value }
                        })}
                        className="w-full h-10 rounded-lg cursor-pointer border border-gray-300"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-600 mb-2">Font Family</label>
                      <select
                        value={templateData.style.fontFamily}
                        onChange={(e) => setTemplateData({
                          ...templateData,
                          style: { ...templateData.style, fontFamily: e.target.value }
                        })}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg"
                      >
                        <option value="Inter">Inter</option>
                        <option value="Roboto">Roboto</option>
                        <option value="Open Sans">Open Sans</option>
                        <option value="Montserrat">Montserrat</option>
                        <option value="Poppins">Poppins</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-600 mb-2">Layout</label>
                      <select
                        value={templateData.style.layout}
                        onChange={(e) => setTemplateData({
                          ...templateData,
                          style: { ...templateData.style, layout: e.target.value }
                        })}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg"
                      >
                        <option value="modern">Modern</option>
                        <option value="classic">Classic</option>
                        <option value="minimal">Minimal</option>
                        <option value="executive">Executive</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={createTemplate}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Create Template
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Template Preview Modal */}
        {showPreviewModal && selectedTemplate && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Template Details</h2>
                  <button 
                    onClick={() => setShowPreviewModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-gray-900 text-lg">{selectedTemplate.name}</h3>
                    <p className="text-gray-600 mt-1">{selectedTemplate.description}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-sm text-gray-600">Type</div>
                      <div className="font-medium">{selectedTemplate.contentType?.split('/')[1]?.toUpperCase() || 'PDF'}</div>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-sm text-gray-600">Created</div>
                      <div className="font-medium">{formatDate(selectedTemplate.createdAt)}</div>
                    </div>
                  </div>
                  
                  {selectedTemplate.style && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">Style Configuration</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-6 h-6 rounded border" 
                            style={{ backgroundColor: selectedTemplate.style.primaryColor || "#0EA5E9" }}
                          />
                          <div>
                            <div className="text-sm font-medium text-gray-700">Primary Color</div>
                            <div className="text-xs text-gray-500">{selectedTemplate.style.primaryColor}</div>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          <Type className="w-4 h-4 inline mr-1" />
                          Font: {selectedTemplate.style.fontFamily}
                        </div>
                        <div className="text-sm text-gray-600">
                          <Layout className="w-4 h-4 inline mr-1" />
                          Layout: {selectedTemplate.style.layout}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    onClick={() => setShowPreviewModal(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      downloadTemplate(selectedTemplate);
                      setShowPreviewModal(false);
                    }}
                    className="px-6 py-2 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg flex items-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Download
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="text-center text-gray-500 text-sm">
            <p>CV Template Management System • {templates.length} templates available</p>
          </div>
        </div>
      </div>
    </div>
  );
}