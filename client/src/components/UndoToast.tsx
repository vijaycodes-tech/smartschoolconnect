import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Undo2 } from "lucide-react"

interface UndoToastProps {
  message: string
  onUndo: () => void
  duration?: number
}

export function useUndoToast() {
  const { toast, dismiss } = useToast()

  const showUndoToast = ({ message, onUndo, duration = 5000 }: UndoToastProps) => {
    const { id } = toast({
      title: "Action Completed",
      description: message,
      duration,
      action: (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            onUndo()
            dismiss()
          }}
          data-testid="undo-button"
        >
          <Undo2 className="h-4 w-4 mr-1" />
          Undo
        </Button>
      ),
    })
    return id
  }

  return { showUndoToast, dismiss }
}