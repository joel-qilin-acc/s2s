import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-4">
        <Spinner className="h-8 w-8" />
        {/* <div className="text-center">
          <h2 className="text-lg font-semibold text-foreground">Loading Dashboard</h2>
          <p className="text-sm text-muted-foreground">Please wait while we prepare your workspace...</p>
        </div> */}
      </div>
    </div>
  );
}
