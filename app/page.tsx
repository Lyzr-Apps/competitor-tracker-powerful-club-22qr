'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/lib/aiAgent'
import { FiHome, FiFileText, FiClock, FiTarget, FiCalendar, FiMenu, FiX, FiBell, FiUser, FiActivity } from 'react-icons/fi'

import DashboardSection from './sections/DashboardSection'
import ReportViewSection from './sections/ReportViewSection'
import ReportHistorySection from './sections/ReportHistorySection'
import CompetitorsSection from './sections/CompetitorsSection'
import DeepDiveModal from './sections/DeepDiveModal'
import ScheduleSection from './sections/ScheduleSection'

const REPORT_AGENT_ID = '69a2719fd6fa89687c20af3b'
const DEEP_DIVE_AGENT_ID = '69a271a000b22915dd81e111'

interface Competitor {
  id: string; name: string; website: string; twitter: string; linkedin: string; dimensions: string[]; addedDate: string
}
interface Report {
  id: string; date: string; competitors: string[]; executiveSummary: string; sections: any; trendAnalysis: string; recommendations: any[]; pdfUrl?: string
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: string }> {
  constructor(props: { children: React.ReactNode }) { super(props); this.state = { hasError: false, error: '' } }
  static getDerivedStateFromError(error: Error) { return { hasError: true, error: error.message } }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: FiHome },
  { key: 'reports', label: 'Reports', icon: FiFileText },
  { key: 'history', label: 'Report History', icon: FiClock },
  { key: 'competitors', label: 'Competitors', icon: FiTarget },
  { key: 'schedule', label: 'Schedule', icon: FiCalendar },
]

const SAMPLE_COMPETITORS: Competitor[] = [
  { id: 's1', name: 'TechCorp', website: 'https://techcorp.com', twitter: '@techcorp', linkedin: 'https://linkedin.com/company/techcorp', dimensions: ['Product & Features', 'Marketing & Messaging', 'Content Strategy', 'Social Engagement', 'News & Press', 'Customer Feedback'], addedDate: '2025-01-15T00:00:00Z' },
  { id: 's2', name: 'InnovateLabs', website: 'https://innovatelabs.io', twitter: '@innovatelabs', linkedin: 'https://linkedin.com/company/innovatelabs', dimensions: ['Product & Features', 'Marketing & Messaging', 'Social Engagement', 'News & Press'], addedDate: '2025-02-01T00:00:00Z' },
  { id: 's3', name: 'DataDriven Inc', website: 'https://datadriven.co', twitter: '@datadrivenco', linkedin: 'https://linkedin.com/company/datadriven', dimensions: ['Product & Features', 'Content Strategy', 'Customer Feedback'], addedDate: '2025-02-10T00:00:00Z' },
]

const SAMPLE_REPORT: Report = {
  id: 'sample-1', date: '2025-02-24T08:00:00Z', competitors: ['TechCorp', 'InnovateLabs', 'DataDriven Inc'],
  executiveSummary: 'This week saw significant product launches from TechCorp and InnovateLabs, while DataDriven Inc focused on content marketing. Key highlights include TechCorp releasing an AI-powered analytics dashboard, InnovateLabs expanding their API ecosystem, and DataDriven publishing a comprehensive industry whitepaper.',
  sections: {
    product_features: { findings: [{ competitor: 'TechCorp', finding: 'Launched AI-powered analytics dashboard with predictive modeling', impact: 'High', evidence: 'Product announcement on techcorp.com/blog' }, { competitor: 'InnovateLabs', finding: 'Added 15 new API endpoints for developer ecosystem', impact: 'Medium', evidence: 'Developer changelog updated Feb 20' }], trend_direction: 'upward', key_takeaway: 'Competitors are heavily investing in AI capabilities' },
    marketing_messaging: { findings: [{ competitor: 'TechCorp', finding: 'Shifted messaging to enterprise-first positioning', impact: 'Medium', evidence: 'Updated homepage and ad campaigns' }], trend_direction: 'stable', key_takeaway: 'Enterprise positioning is becoming the norm' },
    content_strategy: { findings: [{ competitor: 'DataDriven Inc', finding: 'Published comprehensive industry report with 50+ pages', impact: 'High', evidence: 'Report shared across LinkedIn and Twitter' }], trend_direction: 'upward', key_takeaway: 'Long-form content driving thought leadership' },
    social_engagement: { findings: [{ competitor: 'InnovateLabs', finding: 'Twitter engagement up 35% with developer-focused content', impact: 'Medium', evidence: 'Social analytics monitoring' }], trend_direction: 'upward', key_takeaway: 'Developer community engagement is growing' },
    news_press: { findings: [{ competitor: 'TechCorp', finding: 'Featured in TechCrunch for Series C funding round', impact: 'High', evidence: 'TechCrunch article published Feb 22' }], trend_direction: 'upward', key_takeaway: 'Funding rounds creating media attention' },
    customer_feedback: { findings: [{ competitor: 'DataDriven Inc', finding: 'G2 rating improved from 4.2 to 4.5 stars', impact: 'Medium', evidence: 'G2 profile tracking' }], trend_direction: 'stable', key_takeaway: 'Customer satisfaction remains competitive' },
  },
  trendAnalysis: 'The competitive landscape is evolving rapidly with AI integration being the primary differentiator. TechCorp leads in product innovation, InnovateLabs in developer ecosystem, and DataDriven Inc in content thought leadership.',
  recommendations: [
    { recommendation: 'Accelerate AI feature development to match TechCorp pace', priority: 'High', rationale: 'AI analytics is becoming table stakes in the market' },
    { recommendation: 'Invest in developer relations and API documentation', priority: 'Medium', rationale: 'InnovateLabs gaining traction with developer community' },
    { recommendation: 'Launch quarterly industry report to compete with DataDriven', priority: 'Medium', rationale: 'Content thought leadership drives enterprise leads' },
  ],
}

function loadCompetitors(): Competitor[] {
  if (typeof window === 'undefined') return []
  try { const d = localStorage.getItem('ci_competitors'); return d ? JSON.parse(d) : [] } catch { return [] }
}
function saveCompetitors(c: Competitor[]) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem('ci_competitors', JSON.stringify(c)) } catch { /* noop */ }
}
function loadReports(): Report[] {
  if (typeof window === 'undefined') return []
  try { const d = localStorage.getItem('ci_reports'); return d ? JSON.parse(d) : [] } catch { return [] }
}
function saveReports(r: Report[]) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem('ci_reports', JSON.stringify(r)) } catch { /* noop */ }
}

export default function Page() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [competitors, setCompetitors] = useState<Competitor[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [deepDiveOpen, setDeepDiveOpen] = useState(false)
  const [deepDiveTarget, setDeepDiveTarget] = useState<Competitor | null>(null)
  const [deepDiveData, setDeepDiveData] = useState<any>(null)
  const [deepDiveLoading, setDeepDiveLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [sampleMode, setSampleMode] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setCompetitors(loadCompetitors())
    setReports(loadReports())
  }, [])

  useEffect(() => { if (mounted) saveCompetitors(competitors) }, [competitors, mounted])
  useEffect(() => { if (mounted) saveReports(reports) }, [reports, mounted])

  const displayCompetitors = sampleMode ? SAMPLE_COMPETITORS : competitors
  const displayReports = sampleMode ? [SAMPLE_REPORT] : reports

  const handleGenerateReport = async () => {
    if (displayCompetitors.length === 0) { setStatusMsg('Add competitors before generating a report.'); return }
    setLoading(true); setActiveAgentId(REPORT_AGENT_ID); setStatusMsg('')
    try {
      const competitorDetails = displayCompetitors.map(c =>
        `- ${c.name} (Website: ${c.website}, Twitter: ${c.twitter || 'N/A'}, LinkedIn: ${c.linkedin || 'N/A'})\n  Tracking: ${c.dimensions.join(', ')}`
      ).join('\n')
      const message = `Generate a comprehensive weekly competitor intelligence report for the following competitors:\n\n${competitorDetails}\n\nAnalyze all tracking dimensions and produce a detailed strategic report with trend analysis and actionable recommendations.`
      const result = await callAIAgent(message, REPORT_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        const artifactFiles = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs!.artifact_files : []
        const newReport: Report = {
          id: crypto.randomUUID(), date: data?.report_date || new Date().toISOString(),
          competitors: Array.isArray(data?.competitors_analyzed) ? data.competitors_analyzed : displayCompetitors.map(c => c.name),
          executiveSummary: data?.executive_summary ?? '', sections: data?.sections ?? {},
          trendAnalysis: data?.trend_analysis ?? '',
          recommendations: Array.isArray(data?.strategic_recommendations) ? data.strategic_recommendations : [],
          pdfUrl: artifactFiles.length > 0 ? artifactFiles[0]?.file_url : undefined,
        }
        setReports(prev => [newReport, ...prev]); setSelectedReport(newReport); setCurrentPage('reports')
        setStatusMsg('Report generated successfully!')
      } else {
        setStatusMsg(result.error ?? 'Failed to generate report.')
      }
    } catch { setStatusMsg('An error occurred while generating the report.') }
    setLoading(false); setActiveAgentId(null)
  }

  const handleDeepDive = async (comp: Competitor) => {
    setDeepDiveTarget(comp); setDeepDiveOpen(true); setDeepDiveLoading(true); setDeepDiveData(null)
    setActiveAgentId(DEEP_DIVE_AGENT_ID)
    try {
      const message = `Perform a comprehensive deep-dive analysis of ${comp.name}.\n\nWebsite: ${comp.website}\nTwitter: ${comp.twitter || 'N/A'}\nLinkedIn: ${comp.linkedin || 'N/A'}\n\nAnalyze all six tracking dimensions in detail.`
      const result = await callAIAgent(message, DEEP_DIVE_AGENT_ID)
      if (result.success) { setDeepDiveData(result?.response?.result ?? {}) }
      else { setDeepDiveData({ overall_assessment: result.error ?? 'Analysis failed.' }) }
    } catch { setDeepDiveData({ overall_assessment: 'An error occurred during analysis.' }) }
    setDeepDiveLoading(false); setActiveAgentId(null)
  }

  const handleSaveCompetitor = (comp: Competitor) => {
    setCompetitors(prev => { const exists = prev.findIndex(c => c.id === comp.id); if (exists >= 0) { const updated = [...prev]; updated[exists] = comp; return updated } return [...prev, comp] })
  }
  const handleDeleteCompetitor = (id: string) => { setCompetitors(prev => prev.filter(c => c.id !== id)) }
  const handleViewReport = (report: Report) => { setSelectedReport(report); setCurrentPage('reports') }
  const handleAddCompetitor = () => { setCurrentPage('competitors') }

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardSection competitors={displayCompetitors} reports={displayReports} loading={loading} activeAgentId={activeAgentId} onGenerateReport={handleGenerateReport} onDeepDive={handleDeepDive} onViewReport={handleViewReport} onAddCompetitor={handleAddCompetitor} nextScheduledRun={null} />
      case 'reports':
        return <ReportViewSection report={selectedReport ?? (displayReports.length > 0 ? displayReports[0] : null)} onBack={() => setCurrentPage('dashboard')} />
      case 'history':
        return <ReportHistorySection reports={displayReports} onViewReport={handleViewReport} />
      case 'competitors':
        return <CompetitorsSection competitors={displayCompetitors} onSave={handleSaveCompetitor} onDelete={handleDeleteCompetitor} onDeepDive={handleDeepDive} />
      case 'schedule':
        return <ScheduleSection />
      default:
        return <DashboardSection competitors={displayCompetitors} reports={displayReports} loading={loading} activeAgentId={activeAgentId} onGenerateReport={handleGenerateReport} onDeepDive={handleDeepDive} onViewReport={handleViewReport} onAddCompetitor={handleAddCompetitor} nextScheduledRun={null} />
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground" style={{ background: 'linear-gradient(135deg, hsl(120, 25%, 96%) 0%, hsl(140, 30%, 94%) 35%, hsl(160, 25%, 95%) 70%, hsl(100, 20%, 96%) 100%)' }}>
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className={`${sidebarOpen ? 'w-60' : 'w-0 md:w-16'} transition-all duration-300 shrink-0 relative z-20`}>
            <div className={`h-full flex flex-col backdrop-blur-[16px] bg-white/75 border-r border-white/[0.18] shadow-md ${sidebarOpen ? 'w-60' : 'w-0 md:w-16'} overflow-hidden transition-all duration-300`}>
              <div className="p-4 flex items-center gap-3 shrink-0">
                <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors">
                  {sidebarOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
                </button>
                {sidebarOpen && <span className="font-semibold text-sm tracking-tight whitespace-nowrap">CI Hub</span>}
              </div>
              <Separator className="opacity-50" />
              <nav className="flex-1 py-3 px-2 space-y-1">
                {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
                  <button key={key} onClick={() => setCurrentPage(key)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${currentPage === key ? 'bg-primary text-primary-foreground shadow-sm' : 'text-foreground/70 hover:bg-primary/10 hover:text-foreground'}`}>
                    <Icon className="h-4 w-4 shrink-0" />
                    {sidebarOpen && <span className="whitespace-nowrap">{label}</span>}
                  </button>
                ))}
              </nav>
              {sidebarOpen && (
                <div className="p-3 border-t border-border/30">
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1.5"><FiActivity className="h-3 w-3" /> Agents</p>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full shrink-0 ${activeAgentId === REPORT_AGENT_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                        <span className="text-[11px] text-muted-foreground">Report Orchestrator</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full shrink-0 ${activeAgentId === DEEP_DIVE_AGENT_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                        <span className="text-[11px] text-muted-foreground">Deep Dive Agent</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Main */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Header */}
            <header className="h-14 shrink-0 flex items-center justify-between px-6 backdrop-blur-[16px] bg-white/60 border-b border-white/[0.18]">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-1.5 rounded-lg hover:bg-primary/10">
                  <FiMenu className="h-5 w-5" />
                </button>
                <h1 className="text-lg font-semibold tracking-tight">Competitor Intelligence Hub</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Sample Data</span>
                  <Switch checked={sampleMode} onCheckedChange={setSampleMode} />
                </div>
                <button className="p-2 rounded-lg hover:bg-primary/10 relative">
                  <FiBell className="h-4 w-4 text-muted-foreground" />
                </button>
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <FiUser className="h-4 w-4 text-primary" />
                </div>
              </div>
            </header>

            {/* Status Bar */}
            {statusMsg && (
              <div className="px-6 py-2 bg-primary/5 border-b border-primary/10">
                <p className="text-xs text-foreground">{statusMsg}</p>
              </div>
            )}

            {/* Content */}
            <ScrollArea className="flex-1">
              <main className="p-6 max-w-7xl mx-auto w-full">
                {renderContent()}
              </main>
            </ScrollArea>
          </div>
        </div>

        {/* Deep Dive Modal */}
        <DeepDiveModal open={deepDiveOpen} onClose={() => setDeepDiveOpen(false)} competitor={deepDiveTarget} loading={deepDiveLoading} data={deepDiveData} />
      </div>
    </ErrorBoundary>
  )
}
