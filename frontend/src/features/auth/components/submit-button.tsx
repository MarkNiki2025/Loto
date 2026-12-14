import { LoaderCircle } from "lucide-react";
import { Button } from "@/shared/components/button";

type SubmitButtonProps = {
  pending: boolean;
  children: React.ReactNode;
};

export function SubmitButton({ pending, children }: SubmitButtonProps) {
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending} aria-busy={pending}>
      {pending ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden /> : null}
      {children}
    </Button>
  );
}
