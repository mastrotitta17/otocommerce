export default function RefundPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">Refund Policy</h1>
      <p className="text-sm text-muted-foreground mb-8">
        <span className="font-medium text-foreground">Last updated:</span>{" "}
        January 10, 2026
      </p>

      <div className="space-y-6 text-sm text-muted-foreground leading-6">
        <p>
          This Refund Policy explains when refunds may be issued for purchases
          made on <span className="text-foreground">Listflow</span> (the
          “Service”). By purchasing a subscription or paid plan, you agree to
          this Refund Policy.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          1. General Rule
        </h2>
        <p>
          We aim to be fair and transparent. Refunds may be available only under
          the conditions described below. If a refund is approved, it will be
          issued back to the original payment method.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          2. Subscription Refund Eligibility
        </h2>
        <p>
          Unless otherwise required by applicable law, subscription fees are
          generally <span className="text-foreground">non-refundable</span>.
          However, we may provide a refund in the following cases:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <span className="text-foreground">First-time purchase:</span> If you
            are a new customer and request a refund within{" "}
            <span className="text-foreground">7 days</span> of your initial
            subscription purchase, we may approve a refund at our discretion.
          </li>
          <li>
            <span className="text-foreground">Duplicate charge:</span> If you
            were charged more than once for the same subscription period, we
            will refund the duplicate amount.
          </li>
          <li>
            <span className="text-foreground">Service failure:</span> If the
            Service was materially unavailable for an extended period and you
            could not reasonably use it, we may approve a refund or provide
            account credit at our discretion.
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-foreground">
          3. Non-Refundable Cases
        </h2>
        <p>Refunds are not provided for:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Renewal charges after your subscription has renewed</li>
          <li>Partial subscription periods (unused time is not prorated)</li>
          <li>
            Charges related to misuse, policy violations, or prohibited use of
            the Service
          </li>
          <li>
            Issues caused by third-party platforms (for example, Etsy/eBay API
            limitations, store restrictions, or account bans) outside our
            control
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-foreground">
          4. Trials and Free Usage
        </h2>
        <p>
          If we offer free trials or free usage allowances, the details will be
          displayed on the pricing page or during checkout. Unless explicitly
          stated otherwise, free trials do not include cash refunds because no
          payment is collected during the free period.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          5. How to Request a Refund
        </h2>
        <p>
          To request a refund, email us with the following information:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>The email address used for your account</li>
          <li>The plan purchased and the date of purchase</li>
          <li>A brief reason for the refund request</li>
        </ul>
        <p>
          Send your request to:
          <br />
          <span className="text-foreground">teoman@listflow.pro</span>
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          6. Refund Processing Time
        </h2>
        <p>
          If approved, refunds are typically processed within{" "}
          <span className="text-foreground">5–10 business days</span>, depending
          on your bank or card issuer.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          7. Contact
        </h2>
        <p>
          If you have any questions about this Refund Policy, contact us at:
          <br />
          <span className="text-foreground">teoman@listflow.pro</span>
        </p>
      </div>
    </div>
  );
}
