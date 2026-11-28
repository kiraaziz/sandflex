import { createFileRoute } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import { useTransactionFetch } from "@/hooks/useTransactionFetch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { HugeiconsIcon } from "@hugeicons/react"
import { 
  Wallet01Icon, 
  Coins01Icon, 
  LockKeyIcon, 
  RefreshIcon, 
  Copy01Icon, 
  CheckmarkCircle01Icon 
} from "@hugeicons/core-free-icons"
import QRCode from "react-qr-code"
import { toast } from "sonner"

export const Route = createFileRoute("/w/wallet/")({
  component: WalletProfilePage,
})

interface WalletProfile {
  userId: string
  tokens: number
  frozenTokens: number
  disabled: boolean
  receiveToken: string
  userDataJson: string
}

function WalletProfilePage() {
  const [wallet, setWallet] = useState<WalletProfile | null>(null)
  const [copied, setCopied] = useState(false)

  // Fetch profile on mount
  const [isFetching, fetchProfile] = useTransactionFetch<void>(
    "/wallet/profile",
    "GET",
    (data) => setWallet(data),
    { showSonner: false, refresh: false }
  )

  const [isRegenerating, regenerateToken] = useTransactionFetch<void>(
    "/wallet/regenerate-token",
    "POST",
    (data) => setWallet(data),
    { showSonner: true }
  )

  const [isToggling, toggleWallet] = useTransactionFetch<void>(
    "/wallet/toggle-wallet",
    "POST",
    (data) => setWallet(data),
    { showSonner: true }
  )

  useEffect(() => {
    fetchProfile()
  }, [])

  const copyReceiveToken = () => {
    if (wallet?.receiveToken) {
      navigator.clipboard.writeText(wallet.receiveToken)
      setCopied(true)
      toast.success("Receive token copied to clipboard")
      setTimeout(() => setCopied(false), 2000)
    }
  }

  // Parse user profile metadata if available
  let parsedUserMeta: Record<string, any> = {}
  try {
    if (wallet?.userDataJson) {
      parsedUserMeta = JSON.parse(wallet.userDataJson)
    }
  } catch (e) {
    // fallback if raw string
  }

  if (isFetching && !wallet) {
    return <div className="flex h-48 items-center justify-center text-muted-foreground">Loading wallet...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Wallet & Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your token balances, profile identity, and receive code.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Available Tokens Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Available Tokens</CardTitle>
            <HugeiconsIcon icon={Coins01Icon} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{wallet?.tokens ?? "0.00"}</div>
            <p className="text-xs text-muted-foreground mt-1">Ready for transfers or withdrawals</p>
          </CardContent>
        </Card>

        {/* Frozen Tokens Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Frozen Tokens</CardTitle>
            <HugeiconsIcon icon={LockKeyIcon} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{wallet?.frozenTokens ?? "0.00"}</div>
            <p className="text-xs text-muted-foreground mt-1">Locked in pending operations</p>
          </CardContent>
        </Card>

        {/* Wallet Status Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Wallet Status</CardTitle>
            <HugeiconsIcon icon={Wallet01Icon} className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="flex flex-col justify-between h-[88px]">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${wallet?.disabled ? "bg-destructive" : "bg-emerald-500"}`} />
              <span className="font-medium text-sm">{wallet?.disabled ? "Disabled" : "Active"}</span>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              disabled={isToggling}
              onClick={() => toggleWallet()}
              className="w-full mt-2"
            >
              {/* <HugeiconsIcon icon={PowerButtonIcon} className="mr-2 h-4 w-4" /> */}
              {wallet?.disabled ? "Enable Wallet" : "Disable Wallet"}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* User Profile Info */}
        <Card>
          <CardHeader>
            <CardTitle>User Profile</CardTitle>
            <CardDescription>Synchronized live from authentication service</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">User ID</span>
              <p className="font-mono text-sm bg-muted p-2 rounded-md">{wallet?.userId ?? "N/A"}</p>
            </div>

            {Object.entries(parsedUserMeta).map(([key, value]) => (
              <div key={key} className="space-y-1">
                <span className="text-xs font-medium text-muted-foreground capitalize">{key}</span>
                <p className="text-sm bg-muted p-2 rounded-md">{String(value)}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Receive Code / QR */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Receive Code</CardTitle>
            <CardDescription>Share this QR code or token for others to send you tokens</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center flex-1 gap-4">
            {wallet?.receiveToken ? (
              <div className="bg-white p-4 rounded-xl border shadow-sm">
                <QRCode value={wallet.receiveToken} size={160} level="H" />
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center text-muted-foreground">No receive token generated</div>
            )}

            <div className="flex items-center gap-2 w-full max-w-sm">
              <input 
                type="text" 
                readOnly 
                value={wallet?.receiveToken ?? ""} 
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm font-mono truncate"
              />
              <Button variant="outline" size="icon" onClick={copyReceiveToken}>
                <HugeiconsIcon icon={copied ? CheckmarkCircle01Icon : Copy01Icon} className="h-4 w-4" />
              </Button>
            </div>

            <Button 
              variant="secondary" 
              disabled={isRegenerating} 
              onClick={() => regenerateToken()}
              className="w-full max-w-sm mt-2"
            >
              <HugeiconsIcon icon={RefreshIcon} className="mr-2 h-4 w-4 animate-spin-hover" />
              Regenerate Receive Token
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}