import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useTransactionFetch } from "@/hooks/useTransactionFetch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, QrCodeIcon, LoaderIcon, Coins01Icon } from "@hugeicons/core-free-icons"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
// import { Scanner } from "@yudiel/react-qr-scanner"
import { toast } from "sonner"

const schema = z.object({
  receiveToken: z.string().min(1, "Receive token is required"),
  amount: z.coerce.number().positive("Amount must be greater than zero")
})

type SendValues = z.infer<typeof schema>

export const Route = createFileRoute("/w/transactions/send/")({
  component: SendTransactionPage,
})

function SendTransactionPage() {
  const navigate = useNavigate()
  const [scannerOpen, setScannerOpen] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<SendValues>({
    resolver: zodResolver(schema),
    defaultValues: { receiveToken: "", amount: 0 }
  })

  const [isPending, sendTransaction] = useTransactionFetch<SendValues>(
    "/transaction/send",
    "POST",
    () => {
      navigate({ to: "/w/transactions" })
    },
    { showSonner: true }
  )

  const onSubmit = (data: SendValues) => {
    sendTransaction(data)
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate({ to: "/w/transactions" })}>
          <HugeiconsIcon icon={ArrowLeft01Icon} className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Send Tokens</h1>
          <p className="text-sm text-muted-foreground">Transfer tokens securely using a receiver code or camera scan</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transfer Details</CardTitle>
          <CardDescription>Enter recipient receive token or scan QR code</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FieldGroup>
              <Field data-invalid={!!errors.receiveToken}>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="receiveToken">Receiver Token / Code</FieldLabel>
                  <Dialog open={scannerOpen} onOpenChange={setScannerOpen}>
                    <DialogTrigger asChild>
                      <Button type="button" variant="ghost" size="sm" className="h-auto p-0 text-xs text-primary flex items-center gap-1">
                        <HugeiconsIcon icon={QrCodeIcon} className="h-3.5 w-3.5" />
                        Scan QR
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Scan Receiver QR Code</DialogTitle>
                      </DialogHeader>
                      <div className="p-4">
                        <div className="overflow-hidden rounded-xl border bg-muted aspect-square">
                          {/* {scannerOpen && (
                            <Scanner
                              onScan={(result) => {
                                if (result && result.length > 0) {
                                  const text = result[0].rawValue
                                  setValue("receiveToken", text)
                                  setScannerOpen(false)
                                  toast.success("QR Code scanned successfully")
                                }
                              }}
                              onError={(error) => console.error(error)}
                              constraints={{ facingMode: "environment" }}
                            />
                          )} */}
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <Input
                  id="receiveToken"
                  placeholder="Paste receive token or scan QR..."
                  aria-invalid={!!errors.receiveToken}
                  {...register("receiveToken")}
                />
                <FieldError errors={[errors.receiveToken]} />
              </Field>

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

              <Button type="submit" disabled={isPending} className="w-full mt-2">
                {isPending ? <HugeiconsIcon icon={LoaderIcon} className="animate-spin h-4 w-4" /> : "Send Transfer"}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}