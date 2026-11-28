import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import { useTransactionFetch } from "@/hooks/useTransactionFetch"
import { Button } from "@/components/ui/button"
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
  Clock01Icon
} from "@hugeicons/core-free-icons"

export const Route = createFileRoute("/w/transactions/")({
  component: TransactionsPage,
})

interface TransactionUser {
  name?: string
  email?: string
  [key: string]: any
}

interface Transaction {
  id: string
  senderUserId: string
  receiverUserId: string
  senderData?: TransactionUser
  receiverData?: TransactionUser
  amount: number
  status: "PENDING" | "DONE" | "CANCELLED"
  createdAt: string
}

function TransactionsPage() {
  const navigate = useNavigate()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [actionId, setActionId] = useState<string | null>(null)
  const [actionType, setActionType] = useState<"accept" | "cancel" | null>(null)

  const [isFetching, fetchTransactions] = useTransactionFetch<void>(
    "/transaction",
    "GET",
    (data) => setTransactions(Array.isArray(data) ? data : []),
    { showSonner: false, refresh: false }
  )

  const [isActionPending, runAction] = useTransactionFetch<void>(
    actionId && actionType ? `/transaction/${actionId}/${actionType}` : "/transaction",
    "POST",
    () => {
      setActionId(null)
      setActionType(null)
      fetchTransactions()
    },
    { showSonner: true, refresh: true }
  )

  useEffect(() => {
    fetchTransactions()
  }, [])

  const handleAction = (id: string, type: "accept" | "cancel") => {
    setActionId(id)
    setActionType(type)
    setTimeout(() => {
      runAction()
    }, 10)
  }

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
          {isFetching && transactions.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-muted-foreground">Loading transactions...</div>
          ) : transactions.length === 0 ? (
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
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => {
                  const senderName = tx.senderData?.name || tx.senderUserId
                  const senderEmail = tx.senderData?.email || ""
                  const receiverName = tx.receiverData?.name || tx.receiverUserId
                  const receiverEmail = tx.receiverData?.email || ""

                  return (
                    <TableRow key={tx.id}>
                      <TableCell className="font-mono text-xs">{String(tx.id).substring(0, 8)}...</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-sm">{senderName}</span>
                          {senderEmail && <span className="text-xs text-muted-foreground">{senderEmail}</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-sm">{receiverName}</span>
                          {receiverEmail && <span className="text-xs text-muted-foreground">{receiverEmail}</span>}
                        </div>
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
                      <TableCell className="text-right space-x-2">
                        {tx.status === "PENDING" && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isActionPending}
                              onClick={() => handleAction(tx.id, "accept")}
                            >
                              Accept
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              disabled={isActionPending}
                              onClick={() => handleAction(tx.id, "cancel")}
                            >
                              Cancel
                            </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}