import { useState } from 'react';
import BottomSheet from '../BottomSheet';
import { Button } from '@/components/ui/button';

export default function BottomSheetExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="h-96 flex items-center justify-center bg-background">
      <Button onClick={() => setOpen(true)} data-testid="button-open-sheet">
        Open Bottom Sheet
      </Button>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Request a Ride"
      >
        <div className="space-y-4">
          <p className="text-muted-foreground">
            This is where the ride request form would appear with pickup and dropoff inputs.
          </p>
        </div>
      </BottomSheet>
    </div>
  );
}
