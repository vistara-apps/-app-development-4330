import React, { useState } from 'react';
import { Scale, MessageSquare, FileText, Users, Shield, Zap } from 'lucide-react';
import QueryInterface from './components/QueryInterface';
import TemplatesBrowser from './components/TemplatesBrowser';
import LegalInfo from './components/LegalInfo';

function App() {
  const [activeTab, setActiveTab] = useState('advice');

  const tabs = [
    { id: 'advice', label: 'Get Advice', icon: MessageSquare },
    { id: 'templates', label: 'Templates', icon: FileText },
    { id: 'info', label: 'Legal Info', icon: Shield }
  ];

  const features = [
    {
      icon: MessageSquare,
      title: 'Plain-Language Legal Summaries',
      description: 'Clear, easy-to-understand explanations of common legal rights and procedures.'
    },
    {
      icon: Shield,
      title: 'Jurisdiction-Specific Guidance',
      description: 'Tailored legal information based on your geographic location.'
    },
    {
      icon: Zap,
      title: 'Actionable Next Steps',
      description: 'Step-by-step guidance on what actions you should take.'
    },
    {
      icon: FileText,
      title: 'Document Templates',
      description: 'Pre-written letters, forms, and messages for common legal scenarios.'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-700">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Scale className="h-8 w-8 text-white" />
              <div>
                <h1 className="text-2xl font-bold text-white">LegalEase Frame</h1>
                <p className="text-white/80 text-sm">Understand your rights, act with confidence</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-white/80">
                <Users className="h-4 w-4" />
                <span className="text-sm">Powered by AI</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white/5 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-4 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-white text-white'
                      : 'border-transparent text-white/60 hover:text-white/80'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {activeTab === 'advice' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white mb-4">Get Legal Advice</h2>
              <p className="text-white/80 text-lg max-w-2xl mx-auto">
                Describe your legal situation and get instant, plain-language guidance powered by AI.
              </p>
            </div>
            <QueryInterface />
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white mb-4">Document Templates</h2>
              <p className="text-white/80 text-lg max-w-2xl mx-auto">
                Browse and customize professional legal document templates for common situations.
              </p>
            </div>
            <TemplatesBrowser />
          </div>
        )}

        {activeTab === 'info' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-white mb-4">Legal Information</h2>
              <p className="text-white/80 text-lg max-w-2xl mx-auto">
                Learn about your legal rights and protections in various situations.
              </p>
            </div>
            <LegalInfo />
          </div>
        )}
      </main>

      {/* Features Section */}
      {activeTab === 'advice' && (
        <section className="max-w-6xl mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <h3 className="text-2xl font-bold text-white mb-4">Why Choose LegalEase?</h3>
            <p className="text-white/80 max-w-2xl mx-auto">
              We make legal information accessible and actionable for everyone.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
                  <Icon className="h-8 w-8 text-white mb-4" />
                  <h4 className="text-lg font-semibold text-white mb-2">{feature.title}</h4>
                  <p className="text-white/80 text-sm">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-white/5 backdrop-blur-sm border-t border-white/10 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4 mb-6">
              <p className="text-yellow-200 text-sm">
                <strong>⚠️ Legal Disclaimer:</strong> This application provides general legal information, not legal advice. 
                Always consult with a qualified attorney for specific legal matters.
              </p>
            </div>
            <p className="text-white/60 text-sm">
              Built with ❤️ for the Farcaster community • LegalEase Frame v1.0
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
