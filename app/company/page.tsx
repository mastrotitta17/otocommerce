export default function CompanyPage() {
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">Company Information</h1>
      <p className="text-sm text-muted-foreground mb-8">
        <span className="font-medium text-foreground">Last updated:</span>{" "}
        January 10, 2026
      </p>

      <div className="space-y-6 text-sm text-muted-foreground leading-6">
        <p>
          <span className="text-foreground font-medium">Listflow</span>{" "}
          (listflow.pro) is a software-as-a-service (SaaS) platform operated by{" "}
          <span className="text-foreground font-medium">FluxNexus LLC</span>. The
          Service provides software tools designed to help sellers manage,
          optimize, and automate parts of their e-commerce workflows.
        </p>

        <div className="space-y-2">
          <p className="font-medium text-foreground">Legal Entity</p>
          <p>FluxNexus LLC</p>
        </div>

        <div className="space-y-2">
          <p className="font-medium text-foreground">Registered Address</p>
          <p>
            1209 Mountain Road Pl NE, Ste 7236
            <br />
            Albuquerque, NM 87110
            <br />
            United States
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-medium text-foreground">Business Type</p>
          <p>Software as a Service (SaaS)</p>
        </div>

        <div className="space-y-2">
          <p className="font-medium text-foreground">Support &amp; Contact</p>
          <p>
            Email:{" "}
            <span className="text-foreground">teoman@listflow.pro</span>
          </p>
          <p>
            Typical response time: 24–48 hours (business days)
          </p>
        </div>

        <p>
          For questions related to our services, subscriptions, billing,
          cancellations, or policies, please contact us using the support email
          above.
        </p>
      </div>
    </div>
  );
}
