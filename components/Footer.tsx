import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border py-8">
      <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-3">
          <Link className="hover:underline" href="/privacy-policy">Privacy</Link>
          <Link className="hover:underline" href="/terms">Terms</Link>
          <Link className="hover:underline" href="/refund-policy">Refund</Link>
          <Link className="hover:underline" href="/cancellation-policy">Cancellation</Link>
          <Link className="hover:underline" href="/contact">Contact</Link>
          <Link className="hover:underline" href="/company">Company</Link>
        </div>

        <div className="space-y-1 mb-2">
          <div>
            Support:{" "}
            <span className="text-foreground">teoman@listflow.pro</span>
          </div>
          <div>
            Operated by{" "}
            <span className="text-foreground">FluxNexus LLC</span> —{" "}
            <span className="text-foreground">United States</span>
          </div>
        </div>

        <p>
          &copy; {new Date().getFullYear()} ListFlow. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
