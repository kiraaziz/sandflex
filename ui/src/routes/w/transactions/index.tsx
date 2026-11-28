import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState, useEffect, useMemo } from "react"
import { useTransactionFetch } from "@/hooks/useTransactionFetch"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  PlusSignIcon,
  CheckmarkCircle01Icon,
  Cancel01Icon,
  Clock01Icon,
  RefreshIcon
} from "@hugeicons/core-free-icons"

export const Route = createFileRoute("/w/transactions/")({
  component: TransactionsPage,
})

interface RawUserData {
  message?: string
}

interface Transaction {
  id: string | number
  senderUserId: string
  receiverUserId: string
  senderData?: RawUserData
  receiverData?: RawUserData
  amount: number
  status: "PENDING" | "DONE" | "CANCELLED"
  createdAt: string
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

function parseUser(data?: RawUserData) {
  if (!data?.message) return null

  const fields: Record<string, string> = {}
  for (const [, key, value] of data.message.matchAll(/(\w+)=([^,}]*)/g)) {
    fields[key] = value.trim()
  }

  return {
    name: fields.name ?? "",
    email: fields.email ?? "",
    photo: fields.photo && fields.photo !== "null" ? fields.photo : undefined,
  }
}

function UserCell({ data }: { data?: RawUserData }) {
  const user = useMemo(() => parseUser(data), [data?.message])
  if (!user) return null

  return (
    <div className="flex items-center gap-3">
      <Avatar className="shrink-0">
        <AvatarImage src={user.photo} alt={user.name} />
        <AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{user.name}</span>
        <span className="truncate text-xs text-muted-foreground">{user.email}</span>
      </div>
    </div>
  )
}

function PendingActions({ id, onDone }: { id: string | number; onDone: () => void }) {
  const options = { showSonner: true, refresh: true }

  const [isAccepting, accept] = useTransactionFetch<void>(
    `/transaction/${id}/accept`, "POST", onDone, options
  )
  const [isCancelling, cancel] = useTransactionFetch<void>(
    `/transaction/${id}/cancel`, "POST", onDone, options
  )

  const disabled = isAccepting || isCancelling

  return (
    <>
      <Button variant="outline" size="sm" disabled={disabled} onClick={() => accept()}>
        Accept
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-destructive hover:text-destructive"
        disabled={disabled}
        onClick={() => cancel()}
      >
        Cancel
      </Button>
    </>
  )
}

function TransactionsPage() {
  const navigate = useNavigate()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loaded, setLoaded] = useState(false)

  const [, fetchTransactions] = useTransactionFetch<void>(
    "/transaction",
    "GET",
    (data) => {
      setTransactions(Array.isArray(data) ? data : [])
      setLoaded(true)
    },
    { showSonner: false, refresh: false }
  )

  useEffect(() => {
    fetchTransactions()
    const interval = setInterval(fetchTransactions, 2000)
    return () => clearInterval(interval)
  }, [])

  const sortedTransactions = useMemo(
    () =>
      [...transactions].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [transactions]
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-sm text-muted-foreground">Send tokens, accept incoming transfers, and review history</p>
        </div>
        <Button onClick={() => navigate({ to: "/w/transactions/send" })}>
          <HugeiconsIcon icon={PlusSignIcon} className="mr-2 h-4 w-4" />
          Send Transfer
        </Button>
      </div>

      <Card className="shadow-none! border-transparent!">
        <CardHeader>
          <CardTitle>Transfer History</CardTitle>
          <CardDescription>All sent and received token transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {!loaded ? (
            <div className="flex h-32 flex-col items-center justify-center gap-3 text-muted-foreground">
              <HugeiconsIcon icon={RefreshIcon} className="h-6 w-6 animate-spin" />
              <span className="text-sm">Loading transactions...</span>
            </div>
          ) : sortedTransactions.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-muted-foreground">
              <img src="/images/construction.png" className="h-15 px-5" />
              <p>No transactions found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Sender</TableHead>
                  <TableHead>Receiver</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTransactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell className="font-mono text-xs">#{tx.id}</TableCell>
                    <TableCell>
                      <UserCell data={tx.senderData} />
                    </TableCell>
                    <TableCell>
                      <UserCell data={tx.receiverData} />
                    </TableCell>
                    <TableCell className="font-semibold">{tx.amount}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${tx.status === "DONE" ? "bg-emerald-500/10 text-emerald-500" :
                        tx.status === "PENDING" ? "bg-amber-500/10 text-amber-500" :
                          "bg-destructive/10 text-destructive"
                        }`}>
                        {tx.status === "DONE" && <HugeiconsIcon icon={CheckmarkCircle01Icon} className="h-3 w-3" />}
                        {tx.status === "PENDING" && <HugeiconsIcon icon={Clock01Icon} className="h-3 w-3" />}
                        {tx.status === "CANCELLED" && <HugeiconsIcon icon={Cancel01Icon} className="h-3 w-3" />}
                        {tx.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {formatDate(tx.createdAt)}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      {tx.status === "PENDING" && (
                        <PendingActions id={tx.id} onDone={fetchTransactions} />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}