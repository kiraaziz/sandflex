import { createFileRoute } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useTransactionFetch } from "@/hooks/useTransactionFetch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  PlusSignIcon,
  Coins01Icon,
  CheckmarkCircle01Icon,
  Cancel01Icon,
  Clock01Icon,
  LoaderIcon
} from "@hugeicons/core-free-icons"

export const Route = createFileRoute("/w/withdrawals/")({
  component: WithdrawalsPage,
})

const schema = z.object({
  amount: z.coerce.number().positive("Amount must be greater than zero"),
  destinationAccount: z.string().min(1, "Destination account/address is required")
})

type WithdrawalValues = z.infer<typeof schema>

interface Withdrawal {
  id: string
  amount: number
  destinationAccount: string
  status: "PENDING" | "COMPLETED" | "CANCELLED" | "REJECTED"
  createdAt: string
}

function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [cancelId, setCancelId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<WithdrawalValues>({
    defaultValues: { amount: 0, destinationAccount: "" }
  })

  // Using explicit path prefix to match Spring Boot /api mapping
  const [isFetching, fetchWithdrawals] = useTransactionFetch<void>(
    "/withdrawal",
    "GET",
    (data) => setWithdrawals(Array.isArray(data) ? data : data.content || []),
    { showSonner: false, refresh: false }
  )

  const [isCreating, createWithdrawal] = useTransactionFetch<WithdrawalValues>(
    "/withdrawal",
    "POST",
    () => {
      setDialogOpen(false)
      reset()
      fetchWithdrawals()
    },
    { showSonner: true, refresh: true }
  )

  const [isCancelling, cancelWithdrawal] = useTransactionFetch<void>(
    cancelId ? `/withdrawal/${cancelId}/cancel` : "/withdrawal",
    "POST",
    () => {
      setCancelId(null)
      fetchWithdrawals()
    },
    { showSonner: true, refresh: true }
  )

  useEffect(() => {
    fetchWithdrawals()
  }, [])

  const onSubmit = (data: WithdrawalValues) => {
    createWithdrawal(data)
  }

  const handleCancel = (id: string) => {
    setCancelId(id)
    setTimeout(() => {
      cancelWithdrawal()
    }, 10)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Withdrawals</h1>
          <p className="text-sm text-muted-foreground">Request token payouts and track your withdrawal history</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger >
            <Button>
              <HugeiconsIcon icon={PlusSignIcon} className="mr-2 h-4 w-4" />
              New Withdrawal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Request Withdrawal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
              <FieldGroup>
                <Field data-invalid={!!errors.amount}>
                  <FieldLabel htmlFor="amount">Amount</FieldLabel>
                  <div className="relative">
                    <Input
                      id="amount"
                      type="number"
                      step="any"
                      placeholder="0.00"
                      aria-invalid={!!errors.amount}
                      {...register("amount")}
                      className="pl-9"
                    />
                    <HugeiconsIcon icon={Coins01Icon} className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  </div>
                  <FieldError errors={[errors.amount]} />
                </Field>

                <Field data-invalid={!!errors.destinationAccount}>
                  <FieldLabel htmlFor="destinationAccount">Destination Account / Address</FieldLabel>
                  <Input
                    id="destinationAccount"
                    placeholder="Enter bank account or wallet address"
                    aria-invalid={!!errors.destinationAccount}
                    {...register("destinationAccount")}
                  />
                  <FieldError errors={[errors.destinationAccount]} />
                </Field>

                <Button type="submit" disabled={isCreating} className="w-full mt-4">
                  {isCreating ? <HugeiconsIcon icon={LoaderIcon} className="animate-spin h-4 w-4" /> : "Submit Request"}
                </Button>
              </FieldGroup>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Withdrawal History</CardTitle>
          <CardDescription>All submitted payout requests and current statuses</CardDescription>
        </CardHeader>
        <CardContent>
          {isFetching && withdrawals.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-muted-foreground">Loading withdrawals...</div>
          ) : withdrawals.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-muted-foreground">
              <img src="/images/construction.png" className="h-15 px-5" />
              No withdrawal requests found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {withdrawals.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs">{String(item.id).substring(0, 8)}...</TableCell>
                    <TableCell className="font-mono text-xs truncate max-w-[150px]">{item.destinationAccount}</TableCell>
                    <TableCell className="font-semibold">{item.amount}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${item.status === "COMPLETED" ? "bg-emerald-500/10 text-emerald-500" :
                        item.status === "PENDING" ? "bg-amber-500/10 text-amber-500" :
                          "bg-destructive/10 text-destructive"
                        }`}>
                        {item.status === "COMPLETED" && <HugeiconsIcon icon={CheckmarkCircle01Icon} className="h-3 w-3" />}
                        {item.status === "PENDING" && <HugeiconsIcon icon={Clock01Icon} className="h-3 w-3" />}
                        {(item.status === "CANCELLED" || item.status === "REJECTED") && <HugeiconsIcon icon={Cancel01Icon} className="h-3 w-3" />}
                        {item.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {item.status === "PENDING" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive h-8 px-2"
                          disabled={isCancelling}
                          onClick={() => handleCancel(item.id)}
                        >
                          Cancel
                        </Button>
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