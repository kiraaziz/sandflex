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
import NumberFlow from '@number-flow/react'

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
  const [loaded, setLoaded] = useState(false)
  const [copied, setCopied] = useState(false)

  const [isFetching, fetchProfile] = useTransactionFetch<void>(
    "/wallet/profile",
    "GET",
    (data) => {
      setWallet(data)
      setLoaded(true)
    },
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
    const interval = setInterval(fetchProfile, 2000)
    return () => clearInterval(interval)
  }, [])

  const copyReceiveToken = () => {
    if (wallet?.receiveToken) {
      navigator.clipboard.writeText(wallet.receiveToken)
      setCopied(true)
      toast.success("Receive token copied to clipboard")
      setTimeout(() => setCopied(false), 2000)
    }
  }

  let parsedUserMeta: Record<string, any> = {}
  try {
    if (wallet?.userDataJson) {
      parsedUserMeta = JSON.parse(wallet.userDataJson)
    }
  } catch (e) {
  }

  if (!loaded) {
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-3 text-muted-foreground">
        <HugeiconsIcon icon={RefreshIcon} className="h-6 w-6 animate-spin" />
        <span className="text-sm">Loading wallet...</span>
      </div>
    )
  }

  if (!wallet) {
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-3 text-muted-foreground">
        <HugeiconsIcon icon={Wallet01Icon} className="h-6 w-6" />
        <span className="text-sm">No wallet data found</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Wallet & Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your token balances, profile identity, and receive code.</p>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className=" col-span-2">
          <Card className="flex flex-col w-full h-full">
            <CardHeader>
              <CardTitle>Receive Code</CardTitle>
              <CardDescription>Share this QR code or token for others to send you tokens</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-row items-center justify-center flex-1 gap-4  px-10">
              {wallet?.receiveToken ? (
                <div className="bg-white p-4 rounded-xl border shadow-sm">
                  <QRCode value={wallet.receiveToken} size={250} level="H" />
                </div>
              ) : (
                <div className="h-40 flex items-center justify-center text-muted-foreground">No receive token generated</div>
              )}

              <div className="flex items-center justify-center gap-5 w-full flex-col">
                <Button
                  variant="secondary"
                  disabled={isRegenerating}
                  onClick={() => regenerateToken()}
                  className="w-full max-w-sm mt-2"
                >
                  <HugeiconsIcon icon={RefreshIcon} className="mr-2 h-4 w-4 animate-spin-hover" />
                  Regenerate Receive Token
                </Button>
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
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Available Tokens</CardTitle>
              <HugeiconsIcon icon={Coins01Icon} className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                <NumberFlow value={wallet?.tokens || 0} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">Ready for transfers or withdrawals</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Frozen Tokens</CardTitle>
              <HugeiconsIcon icon={LockKeyIcon} className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                <NumberFlow value={wallet?.frozenTokens || 0} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">Locked in pending operations</p>
            </CardContent>
          </Card>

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
                {wallet?.disabled ? "Enable Wallet" : "Disable Wallet"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}