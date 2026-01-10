export default function CancellationPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">Cancellation Policy</h1>
      <p className="text-sm text-muted-foreground mb-8">
        <span className="font-medium text-foreground">Last updated:</span>{" "}
        January 10, 2026
      </p>

      <div className="space-y-6 text-sm text-muted-foreground leading-6">
        <p>
          This Cancellation Policy explains how subscriptions to{" "}
          <span className="text-foreground">Listflow</span> (the “Service”) can
          be cancelled and what happens after cancellation.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          1. Automatic Renewal
        </h2>
        <p>
          Subscriptions are billed on a recurring basis (monthly or yearly,
          depending on the plan you select) and{" "}
          <span className="text-foreground">
            automatically renew unless cancelled
          </span>{" "}
          before the next billing date.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          2. How to Cancel
        </h2>
        <p>You can cancel your subscription at any time by:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            Cancelling inside your account dashboard (recommended), or
          </li>
          <li>
            Contacting support at{" "}
            <span className="text-foreground">teoman@listflow.pro</span>
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-foreground">
          3. When Cancellation Takes Effect
        </h2>
        <p>
          When you cancel, your subscription will remain active until the end of
          your current billing period.{" "}
          <span className="text-foreground">
            You will not be charged again
          </span>{" "}
          unless you re-subscribe. To avoid the next renewal, please cancel
          before your next billing date.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          4. Access After Cancellation
        </h2>
        <p>
          After cancellation, access to paid features generally continues until
          the end of the current billing period. After that date, your account
          may move to a free tier (if available) or lose access to paid
          features. Certain data or history may remain available according to
          our data retention practices.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          5. Fees &amp; Refunds
        </h2>
        <p>
          Cancelling a subscription stops future renewals but does not
          automatically refund fees already paid. Refund eligibility, if any, is
          described in our{" "}
          <span className="text-foreground">Refund Policy</span>.
        </p>

        <h2 className="text-lg font-semibold text-foreground">6. Contact</h2>
        <p>
          If you need help cancelling your subscription, contact us at:
          <br />
          <span className="text-foreground">teoman@listflow.pro</span>
        </p>
      </div>
    </div>
  );
}
