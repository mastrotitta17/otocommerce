export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
      <p className="text-sm text-muted-foreground mb-8">
        <span className="font-medium text-foreground">Last updated:</span>{" "}
        January 10, 2026
      </p>

      <div className="space-y-6 text-sm text-muted-foreground leading-6">
        <p>
          These Terms of Service (“Terms”) govern your access to and use of{" "}
          <span className="text-foreground">Listflow</span> (the “Service”),
          available at <span className="text-foreground">listflow.pro</span>.
          By accessing or using the Service, you agree to these Terms. If you do
          not agree, do not use the Service.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          1. The Service
        </h2>
        <p>
          Listflow is a software-as-a-service (SaaS) platform that helps users
          generate and manage listing-related content and workflows. Some
          features may rely on or integrate with third-party platforms (for
          example, Etsy or eBay) and may change based on those platforms’
          policies, availability, or technical limitations.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          2. Eligibility
        </h2>
        <p>
          You must be at least <span className="text-foreground">18 years</span>{" "}
          old to use the Service. By using the Service, you represent that you
          meet this requirement and that you have the legal authority to enter
          into these Terms.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          3. Accounts &amp; Security
        </h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            You are responsible for maintaining the confidentiality of your
            account credentials.
          </li>
          <li>
            You are responsible for all activities that occur under your
            account.
          </li>
          <li>
            You agree to provide accurate information and keep it up to date.
          </li>
          <li>
            You must notify us promptly of any unauthorized access or security
            breach.
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-foreground">
          4. Acceptable Use
        </h2>
        <p>You agree not to:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Use the Service for any unlawful purpose</li>
          <li>
            Attempt unauthorized access, probe, scan, or test the vulnerability
            of any system
          </li>
          <li>
            Interfere with or disrupt the Service, including abuse, excessive
            automated requests, or malicious activity
          </li>
          <li>
            Upload or generate content that infringes intellectual property
            rights or violates applicable laws
          </li>
          <li>
            Use the Service to facilitate fraud, deception, or prohibited
            activities
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-foreground">
          5. Subscriptions, Billing &amp; Payments
        </h2>
        <p>
          Paid plans are billed in advance according to the selected billing
          cycle (monthly or yearly). Prices and plan details are shown on the
          pricing page or during checkout. Taxes may apply depending on your
          location.
        </p>
        <p>
          <span className="text-foreground">
            Subscriptions automatically renew
          </span>{" "}
          unless cancelled before the next billing date. You can cancel at any
          time in your account dashboard or by contacting support.
        </p>
        <p>
          Payments are securely processed by{" "}
          <span className="text-foreground">Stripe</span>. We do not store your
          full card details on our servers.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          6. Cancellation
        </h2>
        <p>
          You can cancel your subscription at any time. Cancellation takes
          effect at the end of your current billing period and prevents future
          charges. For details, see our{" "}
          <span className="text-foreground">Cancellation Policy</span>.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          7. Refunds
        </h2>
        <p>
          Refund eligibility (if any) is described in our{" "}
          <span className="text-foreground">Refund Policy</span>. Cancelling does
          not automatically entitle you to a refund for fees already paid.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          8. Third-Party Platforms &amp; Integrations
        </h2>
        <p>
          If you connect third-party platforms (such as Etsy or eBay), you
          authorize us to access and process the data you provide or authorize
          through those platforms for the purpose of delivering the Service.
          Third-party services are not under our control and may change,
          suspend, or restrict access at any time. We are not responsible for
          third-party outages, policy changes, or account actions taken by third
          parties (such as store restrictions or bans).
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          9. Intellectual Property
        </h2>
        <p>
          The Service, including its software, design, and related materials,
          is owned by us or our licensors and is protected by intellectual
          property laws. You may not copy, modify, distribute, sell, or lease
          any part of the Service unless permitted in writing.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          10. Disclaimer of Warranties
        </h2>
        <p>
          The Service is provided on an “as is” and “as available” basis. We do
          not guarantee that the Service will be uninterrupted, error-free, or
          meet your specific requirements. You use the Service at your own risk.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          11. Limitation of Liability
        </h2>
        <p>
          To the maximum extent permitted by law, we will not be liable for any
          indirect, incidental, special, consequential, or punitive damages, or
          any loss of profits, revenue, data, or goodwill arising out of or in
          connection with your use of the Service.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          12. Termination
        </h2>
        <p>
          We may suspend or terminate access to the Service if you violate these
          Terms, misuse the Service, or create security or legal risk. You may
          stop using the Service at any time.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          13. Changes to These Terms
        </h2>
        <p>
          We may update these Terms from time to time. We will post the updated
          Terms on this page and update the “Last updated” date above. Continued
          use of the Service after changes means you accept the updated Terms.
        </p>

        <h2 className="text-lg font-semibold text-foreground">14. Contact</h2>
        <p>
          Questions about these Terms can be sent to:
          <br />
          <span className="text-foreground">teoman@listflow.pro</span>
        </p>
      </div>
    </div>
  );
}
