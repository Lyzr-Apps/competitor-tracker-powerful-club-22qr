'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { FiCalendar, FiClock, FiPlay, FiPause, FiRefreshCw, FiCheckCircle, FiXCircle, FiLoader, FiZap } from 'react-icons/fi'
import { listSchedules, getScheduleLogs, pauseSchedule, resumeSchedule, triggerScheduleNow, cronToHuman } from '@/lib/scheduler'
import type { Schedule, ExecutionLog } from '@/lib/scheduler'

const SCHEDULE_ID_INIT = '69a271aa25d4d77f732f108f'

export default function ScheduleSection() {
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [logs, setLogs] = useState<ExecutionLog[]>([])
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(false)
  const [triggering, setTriggering] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [scheduleId, setScheduleId] = useState(SCHEDULE_ID_INIT)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const listResult = await listSchedules()
      if (listResult.success && Array.isArray(listResult.schedules)) {
        const found = listResult.schedules.find(s => s.id === scheduleId)
        if (found) {
          setSchedule(found)
        } else if (listResult.schedules.length > 0) {
          setSchedule(listResult.schedules[0])
          setScheduleId(listResult.schedules[0].id)
        }
      }
      const logsResult = await getScheduleLogs(scheduleId, { limit: 20 })
      if (logsResult.success && Array.isArray(logsResult.executions)) {
        setLogs(logsResult.executions)
      }
    } catch {
      setStatusMsg('Failed to load schedule data')
    }
    setLoading(false)
  }, [scheduleId])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleToggle = async () => {
    if (!schedule) return
    setToggling(true)
    setStatusMsg('')
    try {
      if (schedule.is_active) {
        const result = await pauseSchedule(schedule.id)
        if (result.success) {
          setStatusMsg('Schedule paused successfully')
        } else {
          setStatusMsg(result.error ?? 'Failed to pause schedule')
        }
      } else {
        const result = await resumeSchedule(schedule.id)
        if (result.success) {
          setStatusMsg('Schedule resumed successfully')
        } else {
          setStatusMsg(result.error ?? 'Failed to resume schedule')
        }
      }
      await loadData()
    } catch {
      setStatusMsg('Failed to toggle schedule')
    }
    setToggling(false)
  }

  const handleTrigger = async () => {
    if (!schedule) return
    setTriggering(true)
    setStatusMsg('')
    try {
      const result = await triggerScheduleNow(schedule.id)
      if (result.success) {
        setStatusMsg('Schedule triggered. Report generation started.')
      } else {
        setStatusMsg(result.error ?? 'Failed to trigger schedule')
      }
      setTimeout(() => loadData(), 3000)
    } catch {
      setStatusMsg('Failed to trigger schedule')
    }
    setTriggering(false)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Schedule Management</h2>
          <p className="text-sm text-muted-foreground mt-1">Configure automated report generation</p>
        </div>
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
          <CardContent className="pt-6 space-y-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
            <Skeleton className="h-10 w-40" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Schedule Management</h2>
          <p className="text-sm text-muted-foreground mt-1">Configure automated report generation</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} className="gap-2">
          <FiRefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm">{statusMsg}</div>
      )}

      <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <FiCalendar className="h-4 w-4 text-primary" /> Report Schedule
            </CardTitle>
            <Badge variant={schedule?.is_active ? 'default' : 'secondary'} className={schedule?.is_active ? 'bg-green-600 hover:bg-green-600' : ''}>
              {schedule?.is_active ? 'Active' : 'Paused'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Frequency</p>
              <p className="text-sm font-medium">{schedule?.cron_expression ? cronToHuman(schedule.cron_expression) : 'Not configured'}</p>
              <p className="text-xs text-muted-foreground font-mono">{schedule?.cron_expression ?? ''}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Timezone</p>
              <p className="text-sm font-medium">{schedule?.timezone ?? 'N/A'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Next Run</p>
              <p className="text-sm font-medium">
                {schedule?.next_run_time ? new Date(schedule.next_run_time).toLocaleString() : 'Not scheduled'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Last Run</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">
                  {schedule?.last_run_at ? new Date(schedule.last_run_at).toLocaleString() : 'Never'}
                </p>
                {schedule?.last_run_success !== null && schedule?.last_run_success !== undefined && (
                  schedule.last_run_success
                    ? <FiCheckCircle className="h-4 w-4 text-green-600" />
                    : <FiXCircle className="h-4 w-4 text-red-500" />
                )}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Schedule ID</p>
              <p className="text-xs font-mono text-muted-foreground">{schedule?.id ?? 'N/A'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-border/50">
            <div className="flex items-center gap-2">
              <Switch
                checked={schedule?.is_active ?? false}
                onCheckedChange={handleToggle}
                disabled={toggling}
              />
              <span className="text-sm font-medium">
                {toggling ? 'Updating...' : (schedule?.is_active ? 'Active' : 'Paused')}
              </span>
            </div>
            <Button variant="outline" size="sm" className="gap-2 ml-auto" onClick={handleTrigger} disabled={triggering}>
              {triggering ? (
                <><FiLoader className="h-3.5 w-3.5 animate-spin" /> Triggering...</>
              ) : (
                <><FiZap className="h-3.5 w-3.5" /> Run Now</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FiClock className="h-4 w-4 text-primary" /> Execution History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No execution logs available yet.</p>
          ) : (
            <ScrollArea className="max-h-[400px]">
              <div className="space-y-2">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-white/30">
                    <div className="flex items-center gap-3">
                      {log.success ? (
                        <FiCheckCircle className="h-4 w-4 text-green-600 shrink-0" />
                      ) : (
                        <FiXCircle className="h-4 w-4 text-red-500 shrink-0" />
                      )}
                      <div>
                        <p className="text-sm font-medium">
                          {log.executed_at ? new Date(log.executed_at).toLocaleString() : 'Unknown time'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Attempt {log.attempt ?? 1}/{log.max_attempts ?? 1}
                          {log.error_message && <span className="text-red-500 ml-2">{log.error_message}</span>}
                        </p>
                      </div>
                    </div>
                    <Badge variant={log.success ? 'default' : 'destructive'} className={`text-[10px] ${log.success ? 'bg-green-600 hover:bg-green-600' : ''}`}>
                      {log.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
