export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">Contact</h1>
      <p className="text-sm text-muted-foreground mb-8">
        <span className="font-medium text-foreground">Last updated:</span>{" "}
        January 10, 2026
      </p>

      <div className="space-y-6 text-sm text-muted-foreground leading-6">
        <p>
          Need help with your account, billing, or the Service? You can reach us
          using the contact details below.
        </p>

        <div className="space-y-3">
          <div>
            <p className="font-medium text-foreground">Support Email</p>
            <p>
              <span className="text-foreground">teoman@listflow.pro</span>
            </p>
          </div>

          <div>
            <p className="font-medium text-foreground">What to include</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Your account email</li>
              <li>A short description of the issue</li>
              <li>
                If billing-related: the plan name and the approximate purchase
                date
              </li>
            </ul>
          </div>

          <div>
            <p className="font-medium text-foreground">Response time</p>
            <p>Typical response time: 24–48 hours (business days).</p>
          </div>

          <div>
            <p className="font-medium text-foreground">Service note</p>
            <p>
              Payments are securely processed by Stripe. We do not store full
              credit card details on our servers.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-xs text-muted-foreground">
            If you contact us, we may need additional information to verify your
            account ownership for security reasons.
          </p>
        </div>
      </div>
    </div>
  );
}
