import { useRouter } from "@tanstack/react-router"
import { useTransition } from "react"
import { toast } from "sonner"

export type UseTransactionFetchReturn<DataType = any> = [
    boolean,
    (data?: DataType, showInfo?: boolean) => Promise<void>
]

export function useTransactionFetch<DataType = unknown>(
    path: string,
    method: "GET" | "POST" | "DELETE" | "PUT" | "PATCH",
    action?: (data: any) => void,
    {
        showSonner = true,
        showActionOnError = false,
        refresh = true,
    }: {
        showSonner?: boolean,
        showActionOnError?: boolean,
        refresh?: boolean
    } = {}
): UseTransactionFetchReturn<DataType> {

    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const Run = async (data?: DataType): Promise<void> => {
        startTransition(async () => {
            try {
                const options: RequestInit = {
                    method,
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("AUTH_TOKEN")}`
                    },
                    cache: "no-cache",
                }

                if (method !== "GET" && data !== undefined) {
                    options.body = JSON.stringify(data)
                }

                const req = await fetch(`http://localhost:8080/api/operations${path}`, options)
                
                const text = await req.text()
                const res = text ? JSON.parse(text) : {}

                if (!req.ok) {
                    showSonner && toast.error(`🥲 ${res.message || res.error || `Error: ${req.status}`}`)

                    if (showActionOnError && action) {
                        action(res)
                    }

                    return
                }

                refresh && router.invalidate()

                if (res.success === false) {
                    showSonner && toast.error(`🥲 ${res.message || res.error || "Operation failed"}`)

                    if (showActionOnError && action) {
                        action(res)
                    }
                } else {
                    showSonner && toast.success(`✨🎉 ${res.message || "Success"}`)
                    action && action(res)
                }
            } catch (error: any) {
                console.error(error)
                showSonner && toast.error(`🥲 ${error.message || "Something went wrong"}`)
            }
        })
    }

    return [isPending, Run]
}