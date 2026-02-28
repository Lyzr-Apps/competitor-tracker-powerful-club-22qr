'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { FiTarget, FiCalendar, FiAlertTriangle, FiTrendingUp, FiPlus, FiSearch, FiFileText, FiLoader } from 'react-icons/fi'

interface Competitor {
  id: string
  name: string
  website: string
  twitter: string
  linkedin: string
  dimensions: string[]
  addedDate: string
}

interface Report {
  id: string
  date: string
  competitors: string[]
  executiveSummary: string
  sections: any
  trendAnalysis: string
  recommendations: any[]
  pdfUrl?: string
}

interface DashboardSectionProps {
  competitors: Competitor[]
  reports: Report[]
  loading: boolean
  activeAgentId: string | null
  onGenerateReport: () => void
  onDeepDive: (competitor: Competitor) => void
  onViewReport: (report: Report) => void
  onAddCompetitor: () => void
  nextScheduledRun: string | null
}

const DIMENSION_SHORT: Record<string, string> = {
  'Product & Features': 'Product',
  'Marketing & Messaging': 'Marketing',
  'Content Strategy': 'Content',
  'Social Engagement': 'Social',
  'News & Press': 'News',
  'Customer Feedback': 'Feedback',
}

export default function DashboardSection({
  competitors,
  reports,
  loading,
  activeAgentId,
  onGenerateReport,
  onDeepDive,
  onViewReport,
  onAddCompetitor,
  nextScheduledRun,
}: DashboardSectionProps) {
  const latestReport = Array.isArray(reports) && reports.length > 0 ? reports[0] : null
  const alertCount = latestReport
    ? (Array.isArray(latestReport?.recommendations) ? latestReport.recommendations.filter((r: any) => r?.priority === 'high' || r?.priority === 'High').length : 0)
    : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Monitor your competitive landscape at a glance</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={onAddCompetitor} className="gap-2">
            <FiPlus className="h-4 w-4" /> Add Competitor
          </Button>
          <Button onClick={onGenerateReport} disabled={loading || competitors.length === 0} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            {loading && activeAgentId === '69a2719fd6fa89687c20af3b' ? (
              <><FiLoader className="h-4 w-4 animate-spin" /> Generating...</>
            ) : (
              <><FiFileText className="h-4 w-4" /> Generate Weekly Report</>
            )}
          </Button>
        </div>
      </div>

      {loading && activeAgentId === '69a2719fd6fa89687c20af3b' && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <FiLoader className="h-5 w-5 animate-spin text-primary" />
              <div>
                <p className="text-sm font-medium">Researching competitors...</p>
                <p className="text-xs text-muted-foreground">Analyzing product features, marketing, content, social engagement, news, and customer feedback</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-6 gap-2">
              {['Product', 'Marketing', 'Content', 'Social', 'News', 'Feedback'].map((dim) => (
                <Skeleton key={dim} className="h-2 rounded-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Competitors Tracked</p>
                <p className="text-3xl font-semibold mt-1">{competitors.length}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <FiTarget className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Latest Report</p>
                <p className="text-lg font-semibold mt-1">{latestReport?.date ? new Date(latestReport.date).toLocaleDateString() : 'No reports yet'}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <FiFileText className="h-5 w-5 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Key Alerts</p>
                <p className="text-3xl font-semibold mt-1">{alertCount}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <FiAlertTriangle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Next Scheduled</p>
                <p className="text-sm font-semibold mt-1">{nextScheduledRun ?? 'Not scheduled'}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <FiCalendar className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Tracked Competitors</h3>
        {competitors.length === 0 ? (
          <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
            <CardContent className="py-12 text-center">
              <FiTarget className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h4 className="text-lg font-medium mb-2">Add your first competitor to get started</h4>
              <p className="text-sm text-muted-foreground mb-4">Track product features, marketing strategies, content, social engagement, news, and customer feedback.</p>
              <Button onClick={onAddCompetitor} className="gap-2">
                <FiPlus className="h-4 w-4" /> Add Competitor
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {competitors.map((comp) => (
              <Card key={comp.id} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{comp.name}</CardTitle>
                      <a href={comp.website} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">{comp.website}</a>
                    </div>
                    <Badge variant="secondary" className="text-xs">{comp.dimensions.length} dimensions</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {Array.isArray(comp.dimensions) && comp.dimensions.map((dim) => (
                      <span key={dim} className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-primary/10 text-primary">
                        {DIMENSION_SHORT[dim] ?? dim}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Added {new Date(comp.addedDate).toLocaleDateString()}</span>
                    <Button size="sm" variant="outline" className="gap-1.5 text-xs h-8" onClick={() => onDeepDive(comp)}>
                      <FiSearch className="h-3 w-3" /> Deep Dive
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {latestReport && (
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <FiTrendingUp className="h-4 w-4 text-primary" /> Latest Report Summary
              </CardTitle>
              <Button size="sm" variant="outline" onClick={() => onViewReport(latestReport)} className="text-xs h-8">
                View Full Report
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{latestReport.executiveSummary || 'No summary available.'}</p>
            {Array.isArray(latestReport.recommendations) && latestReport.recommendations.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {latestReport.recommendations.slice(0, 3).map((rec: any, i: number) => (
                  <Badge key={i} variant={rec?.priority === 'high' || rec?.priority === 'High' ? 'destructive' : 'secondary'} className="text-xs">
                    {rec?.recommendation ? (rec.recommendation.length > 60 ? rec.recommendation.slice(0, 60) + '...' : rec.recommendation) : 'Recommendation'}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
