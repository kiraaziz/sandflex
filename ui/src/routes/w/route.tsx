import { Outlet, createFileRoute, useNavigate, useLocation } from "@tanstack/react-router"
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeftRightIcon,
  CreditCardIcon,
  Notification01Icon,
  DashboardSquare01Icon
} from "@hugeicons/core-free-icons"
import { useEffect, useRef, useState } from "react"
import { useAuthFetch } from "#/hooks/useAuthFetch"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useTransactionFetch } from "#/hooks/useTransactionFetch"
import NumberFlow from '@number-flow/react';

export const Route = createFileRoute("/w")({
  component: RouteComponent
})

let audioCtx: AudioContext | null = null

function playNotificationSound() {
  try {
    audioCtx ??= new AudioContext()
    if (audioCtx.state === "suspended") audioCtx.resume()

    const now = audioCtx.currentTime
    const gain = audioCtx.createGain()
    gain.connect(audioCtx.destination)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.2, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)

    ;[880, 1320].forEach((freq, i) => {
      const osc = audioCtx!.createOscillator()
      osc.type = "sine"
      osc.frequency.value = freq
      osc.connect(gain)
      osc.start(now + i * 0.12)
      osc.stop(now + i * 0.12 + 0.25)
    })
  } catch {
    // Browser blocked audio until the user interacts with the page
  }
}

function RouteComponent() {
  const navigate = useNavigate()
  const location = useLocation()

  const navItems = [
    { title: "Wallet & Profile", icon: DashboardSquare01Icon, path: "/w/wallet" },
    { title: "Transactions", icon: ArrowLeftRightIcon, path: "/w/transactions" },
    { title: "Withdrawals", icon: CreditCardIcon, path: "/w/withdrawals" },
    { title: "Notifications", icon: Notification01Icon, path: "/w/notifications" },
  ]

  const [currentUser, setCurrentUser] = useState<any>(null)

  const [wallet, setWallet] = useState<any | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const seenIds = useRef<Set<string> | null>(null)

  const [isFetching, fetchProfile] = useTransactionFetch<void>(
    "/wallet/profile",
    "GET",
    (data) => setWallet(data),
    { showSonner: false, refresh: false }
  )

  const [, fetchNotifications] = useTransactionFetch<void>(
    "/notifications",
    "GET",
    (data) => {
      const list: any[] = Array.isArray(data) ? data : data?.content || []
      const unread = list.filter((n) => !n.viewed)
      setUnreadCount(unread.length)

      // First load only records what exists, so no sound on page open
      if (seenIds.current === null) {
        seenIds.current = new Set(list.map((n) => n.id))
        return
      }

      const hasNew = unread.some((n) => !seenIds.current!.has(n.id))
      list.forEach((n) => seenIds.current!.add(n.id))
      if (hasNew) playNotificationSound()
    },
    { showSonner: false, refresh: false }
  )

  const [loadUser, getUser] = useAuthFetch("/me", "GET", async (res) => {
    if (!res || !res.message) {
      navigate({ to: "/auth/login" })
    } else {
      setCurrentUser(res.message)
    }
  }, { showSonner: false })

  useEffect(() => {
    if (!localStorage.getItem("AUTH_TOKEN")) {
      navigate({ to: "/auth/login" })
    } else {
      getUser({})
    }
  }, [])

  useEffect(() => {
    fetchProfile()
    fetchNotifications()
    const interval = setInterval(() => {
      fetchProfile()
      fetchNotifications()
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  if (loadUser) return <div>Loading(dumy for now)....</div>

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full ">
        <Sidebar>
          <SidebarHeader className="pt-6 px-5 text-xl font-medium flex items-center justify-start gap-2 flex-row">
            <img src="/logo.png" className="h-8 w-max" />
            <span>SandFlex</span>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup className="mt-5">
              <SidebarGroupLabel>Transactions</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => {
                    const isActive = location.pathname === item.path
                    const isNotifications = item.path === "/w/notifications"
                    return (
                      <SidebarMenuItem key={item.path}>
                        <SidebarMenuButton
                          className="py-5 px-3 text-foreground/70 mb-1 transition-all ease-in-out duration-500"
                          isActive={isActive}
                          onClick={() => navigate({ to: item.path })}
                        >
                          <HugeiconsIcon icon={item.icon} className="scale-115" />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                        {isNotifications && unreadCount > 0 && (
                          <SidebarMenuBadge className="top-3.5 right-3 bg-destructive text-white rounded-full">
                            <NumberFlow value={unreadCount} />
                          </SidebarMenuBadge>
                        )}
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup className="">
              <SidebarGroupLabel>Application & APIs</SidebarGroupLabel>
              <SidebarGroupContent className="bg-sidebar-accent/20 border p-2.5 rounded-lg flex gap-2 items-start">
                <img src="/images/construction.png" className="h-12" />
                <div>
                  <h1 className="font-medium">Under Construction</h1>
                  <p className="text-xs text-foreground/60">This feature is still under development. We're working hard to bring it to you soon!</p>
                </div>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarGroupContent className="bg-background border p-2.5 rounded-lg flex gap-2 items-center">
              <Avatar className="shrink-0">
                <AvatarImage src={currentUser?.photo} />
                <AvatarFallback>{currentUser?.name?.slice(0, 2)}</AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <h1 className="truncate">{currentUser?.name}</h1>
                <p className="text-xs text-foreground/80 truncate">
                  {currentUser?.email}
                </p>
              </div>

              <div className="shrink-0 bg-sidebar-primary border px-2 py-1 rounded-full flex items-center justify-center gap-2 font-medium">
                <img src="/images/crypto.png" className="w-5" />
                <NumberFlow value={wallet?.tokens || 0} />
              </div>
            </SidebarGroupContent>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex flex-1 flex-col bg-sidebar py-4">
          <main className="flex-1 bg-background rounded-l-2xl border shadow-xs">
            <header className="flex items-center gap-4 border-b p-4">
              <SidebarTrigger />
            </header>
            <div className="p-5">
              <Outlet />
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}