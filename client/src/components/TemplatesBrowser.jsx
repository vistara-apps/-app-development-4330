import React, { useState, useEffect } from 'react';
import { FileText, Download, Search, Filter } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

function TemplatesBrowser() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'demand-letter', label: 'Demand Letters' },
    { value: 'complaint', label: 'Complaints' },
    { value: 'notice', label: 'Notices' },
    { value: 'contract', label: 'Contracts' },
    { value: 'lease-agreement', label: 'Lease Agreements' },
    { value: 'employment', label: 'Employment' },
    { value: 'business-formation', label: 'Business Formation' },
    { value: 'estate-planning', label: 'Estate Planning' },
    { value: 'consumer-protection', label: 'Consumer Protection' }
  ];

  // Mock templates data for demo
  const mockTemplates = [
    {
      id: 'demand-letter-001',
      title: 'Security Deposit Demand Letter',
      category: 'demand-letter',
      usageContext: 'Request return of security deposit from landlord',
      jurisdiction: 'United States',
      cost: 0.05,
      isPremium: false,
      difficulty: 'beginner',
      usageCount: 245,
      requiredFields: [
        { fieldName: 'landlordName', fieldType: 'text', description: 'Landlord\'s full name', required: true },
        { fieldName: 'tenantName', fieldType: 'text', description: 'Your full name', required: true },
        { fieldName: 'propertyAddress', fieldType: 'address', description: 'Rental property address', required: true },
        { fieldName: 'depositAmount', fieldType: 'number', description: 'Security deposit amount', required: true },
        { fieldName: 'moveOutDate', fieldType: 'date', description: 'Date you moved out', required: true }
      ]
    },
    {
      id: 'employment-002',
      title: 'Workplace Harassment Complaint',
      category: 'employment',
      usageContext: 'File formal complaint about workplace harassment',
      jurisdiction: 'United States',
      cost: 0.05,
      isPremium: true,
      difficulty: 'intermediate',
      usageCount: 89,
      requiredFields: [
        { fieldName: 'employeeName', fieldType: 'text', description: 'Your full name', required: true },
        { fieldName: 'companyName', fieldType: 'text', description: 'Company name', required: true },
        { fieldName: 'supervisorName', fieldType: 'text', description: 'Supervisor\'s name', required: true },
        { fieldName: 'incidentDate', fieldType: 'date', description: 'Date of incident', required: true },
        { fieldName: 'incidentDescription', fieldType: 'text', description: 'Description of harassment', required: true }
      ]
    },
    {
      id: 'contract-003',
      title: 'Service Agreement Contract',
      category: 'contract',
      usageContext: 'Basic service agreement between parties',
      jurisdiction: 'United States',
      cost: 0.10,
      isPremium: true,
      difficulty: 'advanced',
      usageCount: 156,
      requiredFields: [
        { fieldName: 'clientName', fieldType: 'text', description: 'Client\'s full name', required: true },
        { fieldName: 'providerName', fieldType: 'text', description: 'Service provider\'s name', required: true },
        { fieldName: 'serviceDescription', fieldType: 'text', description: 'Description of services', required: true },
        { fieldName: 'paymentAmount', fieldType: 'number', description: 'Payment amount', required: true },
        { fieldName: 'startDate', fieldType: 'date', description: 'Service start date', required: true }
      ]
    }
  ];

  useEffect(() => {
    // In a real app, this would fetch from the API
    setTemplates(mockTemplates);
    setLoading(false);
  }, []);

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.usageContext.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
  };

  const handleGenerateTemplate = async (templateData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/templates/ai-generate`, {
        templateType: templateData.category,
        description: templateData.usageContext,
        jurisdiction: templateData.jurisdiction
      });

      // Create downloadable file
      const blob = new Blob([response.data.generatedTemplate.content], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${templateData.title.replace(/\s+/g, '_')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Template generation error:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-white">Loading templates...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Search and Filter */}
      <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/60" />
              <input
                type="text"
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-white/10 border border-white/20 rounded-md text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
          </div>
          <div className="md:w-64">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/60" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-white/10 border border-white/20 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-white/50"
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value} className="bg-gray-800 text-white">
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <div
            key={template.id}
            className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 hover:border-white/40 transition-colors cursor-pointer"
            onClick={() => handleTemplateSelect(template)}
          >
            <div className="flex items-start justify-between mb-4">
              <FileText className="h-8 w-8 text-white" />
              <div className="flex items-center space-x-2">
                {template.isPremium && (
                  <span className="px-2 py-1 bg-yellow-500/20 text-yellow-200 text-xs rounded-full">
                    Premium
                  </span>
                )}
                <span className="px-2 py-1 bg-white/20 text-white text-xs rounded-full">
                  ${template.cost}
                </span>
              </div>
            </div>

            <h3 className="text-lg font-semibold text-white mb-2">{template.title}</h3>
            <p className="text-white/80 text-sm mb-4 line-clamp-2">{template.usageContext}</p>

            <div className="flex items-center justify-between text-white/60 text-xs">
              <span className="capitalize">{template.difficulty}</span>
              <span>{template.usageCount} uses</span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleGenerateTemplate(template);
              }}
              className="w-full mt-4 flex items-center justify-center space-x-2 px-4 py-2 bg-white text-gray-900 rounded-md font-medium hover:bg-white/90 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Generate Template</span>
            </button>
          </div>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-white/40 mx-auto mb-4" />
          <p className="text-white/60">No templates found matching your criteria.</p>
        </div>
      )}

      {/* Template Details Modal */}
      {selectedTemplate && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">{selectedTemplate.title}</h3>
              <button
                onClick={() => setSelectedTemplate(null)}
                className="text-white/60 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-white/80 mb-6">{selectedTemplate.usageContext}</p>

            <div className="space-y-4 mb-6">
              <h4 className="text-lg font-medium text-white">Required Information</h4>
              <div className="space-y-2">
                {selectedTemplate.requiredFields.map((field, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-white/20">
                    <div>
                      <span className="text-white font-medium">{field.description}</span>
                      {field.required && <span className="text-red-400 ml-1">*</span>}
                    </div>
                    <span className="text-white/60 text-sm capitalize">{field.fieldType}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-white/60 text-sm">
                <div>Difficulty: <span className="capitalize">{selectedTemplate.difficulty}</span></div>
                <div>Used {selectedTemplate.usageCount} times</div>
              </div>
              <button
                onClick={() => handleGenerateTemplate(selectedTemplate)}
                className="flex items-center space-x-2 px-6 py-2 bg-white text-gray-900 rounded-md font-medium hover:bg-white/90 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Generate (${selectedTemplate.cost})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TemplatesBrowser;
