import React, { useState, useEffect } from 'react';
import { Shield, Book, AlertTriangle, ExternalLink, Search } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

function LegalInfo() {
  const [legalInfo, setLegalInfo] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedInfo, setSelectedInfo] = useState(null);

  const categories = [
    { value: '', label: 'All Topics' },
    { value: 'housing', label: 'Housing & Tenants Rights' },
    { value: 'employment', label: 'Employment Law' },
    { value: 'consumer', label: 'Consumer Protection' },
    { value: 'family', label: 'Family Law' },
    { value: 'criminal', label: 'Criminal Law' },
    { value: 'immigration', label: 'Immigration' },
    { value: 'business', label: 'Business Law' },
    { value: 'personal-injury', label: 'Personal Injury' },
    { value: 'bankruptcy', label: 'Bankruptcy' },
    { value: 'estate-planning', label: 'Estate Planning' }
  ];

  // Mock legal information data for demo
  const mockLegalInfo = [
    {
      id: 'housing-001',
      title: 'Tenant Rights: Security Deposits',
      category: 'housing',
      summary: 'Understanding your rights regarding security deposits when renting property.',
      detailedInfo: `Security deposits are funds paid by tenants to landlords to cover potential damages or unpaid rent. Here are your key rights:

**Maximum Deposit Limits:**
- Most states limit security deposits to 1-2 months' rent
- Some states have no limit, but deposits must be reasonable

**Return Timeline:**
- Landlords typically have 14-30 days to return deposits after move-out
- Timeline varies by state - check local laws

**Allowable Deductions:**
- Unpaid rent
- Cleaning beyond normal wear and tear
- Repairs for tenant-caused damage
- NOT for normal wear and tear (faded paint, worn carpets, etc.)

**Documentation Requirements:**
- Landlords must provide itemized list of deductions
- Photos and receipts may be required
- Some states require deposits be held in separate accounts

**Getting Your Deposit Back:**
1. Document property condition at move-in and move-out
2. Clean thoroughly before leaving
3. Provide forwarding address in writing
4. Follow up if deposit isn't returned on time
5. Consider small claims court for wrongful withholding`,
      jurisdiction: 'United States',
      tags: ['security deposit', 'tenant rights', 'rental', 'housing'],
      sourceLinks: [
        { title: 'HUD Tenant Rights', url: 'https://www.hud.gov/topics/rental_assistance/tenantrights', type: 'government' },
        { title: 'State Tenant Laws', url: 'https://www.nolo.com/legal-encyclopedia/state-landlord-tenant-laws', type: 'legal resource' }
      ],
      lastUpdated: '2024-01-15'
    },
    {
      id: 'employment-001',
      title: 'Workplace Harassment: Know Your Rights',
      category: 'employment',
      summary: 'Understanding workplace harassment laws and how to protect yourself.',
      detailedInfo: `Workplace harassment is illegal under federal and state laws. Here's what you need to know:

**Types of Harassment:**
- Sexual harassment
- Harassment based on race, religion, age, disability, or other protected characteristics
- Hostile work environment
- Quid pro quo harassment

**Legal Protections:**
- Title VII of the Civil Rights Act (federal)
- Americans with Disabilities Act
- Age Discrimination in Employment Act
- State and local anti-discrimination laws

**What Constitutes Harassment:**
- Unwelcome conduct based on protected characteristics
- Conduct that creates hostile work environment
- Conduct that affects employment decisions
- Severe or pervasive behavior

**Steps to Take:**
1. Document all incidents (dates, witnesses, details)
2. Report to HR or management following company policy
3. Keep copies of all communications
4. File complaint with EEOC if internal resolution fails
5. Consider consulting with employment attorney

**Employer Responsibilities:**
- Maintain harassment-free workplace
- Investigate complaints promptly
- Take corrective action when harassment occurs
- Protect employees from retaliation

**Retaliation Protection:**
- Employers cannot retaliate for filing complaints
- Retaliation includes demotion, termination, or hostile treatment
- Additional legal remedies available for retaliation`,
      jurisdiction: 'United States',
      tags: ['harassment', 'workplace', 'employment', 'discrimination'],
      sourceLinks: [
        { title: 'EEOC Harassment Guide', url: 'https://www.eeoc.gov/harassment', type: 'government' },
        { title: 'Department of Labor', url: 'https://www.dol.gov/general/topic/harassment', type: 'government' }
      ],
      lastUpdated: '2024-01-10'
    },
    {
      id: 'consumer-001',
      title: 'Consumer Rights: Debt Collection',
      category: 'consumer',
      summary: 'Your rights when dealing with debt collectors and how to protect yourself.',
      detailedInfo: `The Fair Debt Collection Practices Act (FDCPA) protects consumers from abusive debt collection practices:

**Debt Collector Restrictions:**
- Cannot call before 8 AM or after 9 PM
- Cannot contact you at work if prohibited
- Cannot use abusive, deceptive, or unfair practices
- Cannot threaten violence or arrest
- Cannot publish your name on a "bad debt" list

**Required Disclosures:**
- Must identify themselves as debt collectors
- Must provide written validation notice within 5 days
- Must state amount of debt and creditor's name
- Must inform you of right to dispute debt

**Your Rights:**
- Request debt validation in writing
- Dispute the debt within 30 days
- Request collector stop contacting you
- Sue for FDCPA violations
- Report violations to CFPB and state attorney general

**Validation Process:**
1. Request validation in writing within 30 days
2. Collector must provide proof of debt
3. Collection must stop until validation provided
4. If debt is invalid, collector must stop collection

**Prohibited Practices:**
- False threats of legal action
- Claiming to be attorneys or government agents
- Adding unauthorized fees
- Contacting third parties about your debt
- Continuing collection on disputed debts

**Remedies for Violations:**
- Sue for actual damages plus up to $1,000
- Attorney fees may be recoverable
- Report to Consumer Financial Protection Bureau
- File complaint with state attorney general`,
      jurisdiction: 'United States',
      tags: ['debt collection', 'consumer rights', 'FDCPA', 'credit'],
      sourceLinks: [
        { title: 'CFPB Debt Collection', url: 'https://www.consumerfinance.gov/consumer-tools/debt-collection/', type: 'government' },
        { title: 'FTC Debt Collection', url: 'https://www.ftc.gov/business-guidance/resources/debt-collection-faqs', type: 'government' }
      ],
      lastUpdated: '2024-01-12'
    }
  ];

  useEffect(() => {
    // In a real app, this would fetch from the API
    setLegalInfo(mockLegalInfo);
    setLoading(false);
  }, []);

  const filteredInfo = legalInfo.filter(info => {
    const matchesSearch = info.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         info.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         info.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = !selectedCategory || info.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-white">Loading legal information...</div>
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
                placeholder="Search legal topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-white/10 border border-white/20 rounded-md text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
          </div>
          <div className="md:w-64">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-white/50"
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

      {/* Legal Information Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInfo.map((info) => (
          <div
            key={info.id}
            className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 hover:border-white/40 transition-colors cursor-pointer"
            onClick={() => setSelectedInfo(info)}
          >
            <div className="flex items-start justify-between mb-4">
              <Shield className="h-8 w-8 text-white" />
              <span className="px-2 py-1 bg-white/20 text-white text-xs rounded-full capitalize">
                {info.category.replace('-', ' ')}
              </span>
            </div>

            <h3 className="text-lg font-semibold text-white mb-2">{info.title}</h3>
            <p className="text-white/80 text-sm mb-4 line-clamp-3">{info.summary}</p>

            <div className="flex flex-wrap gap-1 mb-4">
              {info.tags.slice(0, 3).map((tag, index) => (
                <span key={index} className="px-2 py-1 bg-white/10 text-white/80 text-xs rounded">
                  {tag}
                </span>
              ))}
              {info.tags.length > 3 && (
                <span className="px-2 py-1 bg-white/10 text-white/80 text-xs rounded">
                  +{info.tags.length - 3} more
                </span>
              )}
            </div>

            <div className="text-white/60 text-xs">
              Updated: {new Date(info.lastUpdated).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {filteredInfo.length === 0 && (
        <div className="text-center py-12">
          <Book className="h-12 w-12 text-white/40 mx-auto mb-4" />
          <p className="text-white/60">No legal information found matching your criteria.</p>
        </div>
      )}

      {/* Legal Information Detail Modal */}
      {selectedInfo && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 max-w-4xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-2xl font-semibold text-white mb-2">{selectedInfo.title}</h3>
                <div className="flex items-center space-x-4 text-white/60 text-sm">
                  <span className="capitalize">{selectedInfo.category.replace('-', ' ')}</span>
                  <span>•</span>
                  <span>{selectedInfo.jurisdiction}</span>
                  <span>•</span>
                  <span>Updated: {new Date(selectedInfo.lastUpdated).toLocaleDateString()}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedInfo(null)}
                className="text-white/60 hover:text-white text-xl"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-medium text-white mb-2">Summary</h4>
                <p className="text-white/90">{selectedInfo.summary}</p>
              </div>

              <div>
                <h4 className="text-lg font-medium text-white mb-2">Detailed Information</h4>
                <div className="text-white/90 leading-relaxed whitespace-pre-wrap">
                  {selectedInfo.detailedInfo}
                </div>
              </div>

              {selectedInfo.sourceLinks && selectedInfo.sourceLinks.length > 0 && (
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Official Resources</h4>
                  <div className="space-y-2">
                    {selectedInfo.sourceLinks.map((link, index) => (
                      <a
                        key={index}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-2 text-white/90 hover:text-white transition-colors"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>{link.title}</span>
                        <span className="text-white/60 text-sm">({link.type})</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-lg font-medium text-white mb-2">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedInfo.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 bg-white/20 text-white text-sm rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="mt-8 pt-4 border-t border-white/20">
              <div className="flex items-start space-x-2 text-yellow-200 text-sm">
                <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <p>
                  <strong>Disclaimer:</strong> This is general legal information, not legal advice. 
                  Laws vary by jurisdiction and change over time. Consult with a qualified attorney 
                  for specific legal matters.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LegalInfo;
