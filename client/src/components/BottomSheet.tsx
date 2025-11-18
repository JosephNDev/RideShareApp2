import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="fixed inset-x-0 bottom-0 top-auto max-h-[85vh] overflow-auto rounded-t-2xl border-t border-border/40 bg-card/95 backdrop-blur-xl p-0 sm:max-w-lg sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:rounded-2xl sm:border data-[state=open]:slide-in-from-bottom-full data-[state=closed]:slide-out-to-bottom-full">
        <DialogHeader className="sticky top-0 z-10 border-b border-border/40 bg-card/80 backdrop-blur-lg px-6 py-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-sheet"
              className="h-8 w-8"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </DialogHeader>
        <div className="px-6 py-4">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
