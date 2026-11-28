import { createFileRoute } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import { useTransactionFetch } from "@/hooks/useTransactionFetch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { HugeiconsIcon } from "@hugeicons/react"
import { Notification01Icon, CheckmarkCircle01Icon, Check } from "@hugeicons/core-free-icons"

export const Route = createFileRoute("/w/notifications/")({
  component: NotificationsPage,
})

interface NotificationItem {
  id: string
  title: string
  message: string
  read: boolean
  createdAt: string
}

function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)

  const [isFetching, fetchNotifications] = useTransactionFetch<void>(
    "/notifications",
    "GET",
    (data) => setNotifications(Array.isArray(data) ? data : data.content || []),
    { showSonner: false, refresh: false }
  )

  const [_, markAsRead] = useTransactionFetch<void>(
    activeId ? `/notifications/${activeId}/read` : "/notifications",
    "POST",
    () => {
      setActiveId(null)
      fetchNotifications()
    },
    { showSonner: false, refresh: true }
  )

  useEffect(() => {
    fetchNotifications()
  }, [])

  const handleMarkRead = (id: string) => {
    setActiveId(id)
    setTimeout(() => {
      markAsRead()
    }, 10)
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground">Stay updated on your transfers, deposits, and account activities</p>
        </div>
      </div>

      <div className="space-y-4">
        {isFetching && notifications.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-muted-foreground">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <Card>
            <CardContent className="flex h-32 items-center justify-center text-muted-foreground">
              <img src="/images/construction.png" className="h-15 px-5" />
              No notifications found
            </CardContent>
          </Card>
        ) : (
          notifications.map((item) => (
            <Card key={item.id} className={item.read ? "opacity-60" : "border-primary/50 shadow-sm"}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div className="flex items-center gap-2">
                  <HugeiconsIcon icon={Notification01Icon} className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base font-semibold">{item.title}</CardTitle>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </CardHeader>
              <CardContent className="flex items-center justify-between pt-2">
                <p className="text-sm text-muted-foreground">{item.message}</p>
                {item.read ? (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0 ml-4">
                    <HugeiconsIcon icon={Check} className="h-3.5 w-3.5 text-emerald-500" />
                    Read
                  </span>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMarkRead(item.id)}
                    className="flex items-center gap-1 shrink-0 ml-4"
                  >
                    <HugeiconsIcon icon={CheckmarkCircle01Icon} className="h-3.5 w-3.5" />
                    Mark Read
                  </Button>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}