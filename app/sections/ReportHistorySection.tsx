'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiFileText, FiCalendar, FiEye, FiDownload } from 'react-icons/fi'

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

interface ReportHistorySectionProps {
  reports: Report[]
  onViewReport: (report: Report) => void
}

export default function ReportHistorySection({ reports, onViewReport }: ReportHistorySectionProps) {
  const sortedReports = Array.isArray(reports)
    ? [...reports].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : []

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Report History</h2>
        <p className="text-sm text-muted-foreground mt-1">Browse and review past intelligence reports</p>
      </div>

      {sortedReports.length === 0 ? (
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardContent className="py-16 text-center">
            <FiFileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h4 className="text-lg font-medium mb-2">No reports generated yet</h4>
            <p className="text-sm text-muted-foreground">Generate your first competitive intelligence report from the Dashboard.</p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-200px)]">
          <div className="space-y-3 pr-4">
            {sortedReports.map((report, idx) => {
              const recCount = Array.isArray(report.recommendations) ? report.recommendations.length : 0
              const highPriority = Array.isArray(report.recommendations)
                ? report.recommendations.filter((r: any) => (r?.priority ?? '').toLowerCase() === 'high').length
                : 0
              const competitorsList = Array.isArray(report.competitors) ? report.competitors : []

              return (
                <Card key={report.id} className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md hover:shadow-lg transition-all duration-300">
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex gap-4 flex-1 min-w-0">
                        <div className="flex flex-col items-center shrink-0">
                          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <FiFileText className="h-5 w-5 text-primary" />
                          </div>
                          {idx < sortedReports.length - 1 && (
                            <div className="w-px h-full bg-border mt-2 min-h-[20px]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-sm font-semibold">
                              Intelligence Report - {report.date ? new Date(report.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Unknown'}
                            </h4>
                            {idx === 0 && <Badge className="text-[10px] bg-primary/10 text-primary hover:bg-primary/10">Latest</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{report.executiveSummary || 'No summary available.'}</p>
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <FiCalendar className="h-3 w-3" />
                              {report.date ? new Date(report.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                            {competitorsList.length > 0 && (
                              <span className="text-xs text-muted-foreground">
                                {competitorsList.length} competitor{competitorsList.length !== 1 ? 's' : ''}
                              </span>
                            )}
                            {recCount > 0 && (
                              <Badge variant="secondary" className="text-[10px]">
                                {recCount} recommendation{recCount !== 1 ? 's' : ''}
                              </Badge>
                            )}
                            {highPriority > 0 && (
                              <Badge variant="destructive" className="text-[10px]">
                                {highPriority} high priority
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {report.pdfUrl && (
                          <a href={report.pdfUrl} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                              <FiDownload className="h-4 w-4" />
                            </Button>
                          </a>
                        )}
                        <Button size="sm" variant="outline" onClick={() => onViewReport(report)} className="gap-1.5 text-xs h-8">
                          <FiEye className="h-3 w-3" /> View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
