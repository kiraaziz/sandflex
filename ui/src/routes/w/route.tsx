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
  SidebarInset, 
  SidebarTrigger 
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import { 
  Wallet01Icon, 
  ArrowLeftRightIcon, 
  CreditCardIcon, 
  Notification01Icon, 
  DashboardSquare01Icon 
} from "@hugeicons/core-free-icons"

export const Route = createFileRoute("/w")({
  component: RouteComponent
})

function RouteComponent() {
  const navigate = useNavigate()
  const location = useLocation()

  const navItems = [
    { title: "Wallet & Profile", icon: DashboardSquare01Icon, path: "/W" },
    { title: "Transactions", icon: ArrowLeftRightIcon, path: "/W/transactions" },
    { title: "Withdrawals", icon: CreditCardIcon, path: "/W/withdrawals" },
    { title: "Notifications", icon: Notification01Icon, path: "/W/notifications" },
  ]

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar>
          <SidebarHeader className="border-b px-6 py-4">
            <div className="flex items-center gap-2 font-semibold">
              <HugeiconsIcon icon={Wallet01Icon} className="h-6 w-6" />
              <span>SandFlex Wallet</span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Operations</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => {
                    const isActive = location.pathname === item.path
                    return (
                      <SidebarMenuItem key={item.path}>
                        <SidebarMenuButton 
                          isActive={isActive} 
                          onClick={() => navigate({ to: item.path })}
                        >
                          <HugeiconsIcon icon={item.icon} className="h-4 w-4" />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <SidebarInset className="flex flex-1 flex-col">
          <header className="flex h-14 items-center gap-4 border-b px-6">
            <SidebarTrigger />
            <div className="font-medium text-sm text-muted-foreground">
              Dashboard / Operations
            </div>
          </header>
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}