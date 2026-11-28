import { createFileRoute } from "@tanstack/react-router"
import { useState, useEffect, useMemo } from "react"
import { useTransactionFetch } from "@/hooks/useTransactionFetch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { HugeiconsIcon } from "@hugeicons/react"
import { Notification01Icon, CheckmarkCircle01Icon, RefreshIcon } from "@hugeicons/core-free-icons"

export const Route = createFileRoute("/w/notifications/")({
  component: NotificationsPage,
})

interface NotificationItem {
  id: string | number
  userId: string
  title: string
  text: string
  viewed: boolean
  timestamp: string
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

function formatDate(value: string) {
  const date = new Date(value)
  return isNaN(date.getTime()) ? "-" : dateFormatter.format(date)
}

function MarkReadButton({ id, onDone }: { id: string | number; onDone: () => void }) {
  const [isMarking, markAsRead] = useTransactionFetch<void>(
    `/notification/${id}/seen`,
    "POST",
    onDone,
    { showSonner: false, refresh: true }
  )

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isMarking}
      onClick={() => markAsRead()}
      className="flex items-center gap-1 shrink-0 ml-4"
    >
      <HugeiconsIcon icon={CheckmarkCircle01Icon} className="h-3.5 w-3.5" />
      Mark Read
    </Button>
  )
}

function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [loaded, setLoaded] = useState(false)

  const [, fetchNotifications] = useTransactionFetch<void>(
    "/notifications",
    "GET",
    (data) => {
      setNotifications(Array.isArray(data) ? data : data.content || [])
      setLoaded(true)
    },
    { showSonner: false, refresh: false }
  )

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 2000)
    return () => clearInterval(interval)
  }, [])

  const sortedNotifications = useMemo(
    () =>
      [...notifications].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
    [notifications]
  )

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground">Stay updated on your transfers, deposits, and account activities</p>
        </div>
      </div>

      <div className="space-y-4">
        {!loaded ? (
          <div className="flex h-32 flex-col items-center justify-center gap-3 text-muted-foreground">
            <HugeiconsIcon icon={RefreshIcon} className="h-6 w-6 animate-spin" />
            <span className="text-sm">Loading notifications...</span>
          </div>
        ) : sortedNotifications.length === 0 ? (
          <Card>
            <CardContent className="flex h-32 items-center justify-center text-muted-foreground">
              <img src="/images/construction.png" className="h-15 px-5" />
              No notifications found
            </CardContent>
          </Card>
        ) : (
          sortedNotifications.map((item) => (
            <Card key={item.id} className={item.viewed ? "opacity-60" : "border-primary/50 shadow-sm"}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div className="flex items-center gap-2">
                  <HugeiconsIcon icon={Notification01Icon} className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base font-semibold">{item.title}</CardTitle>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDate(item.timestamp)}
                </span>
              </CardHeader>
              <CardContent className="flex items-center justify-between pt-2">
                <p className="text-sm text-muted-foreground">{item.text}</p>
                {item.viewed ? (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0 ml-4">
                    <HugeiconsIcon icon={CheckmarkCircle01Icon} className="h-3.5 w-3.5 text-emerald-500" />
                    Read
                  </span>
                ) : (
                  <MarkReadButton id={item.id} onDone={fetchNotifications} />
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}