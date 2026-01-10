export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground mb-8">
        <span className="font-medium text-foreground">Last updated:</span>{" "}
        January 10, 2026
      </p>

      <div className="space-y-6 text-sm text-muted-foreground leading-6">
        <p>
          This Privacy Policy explains how <span className="text-foreground">Listflow</span>{" "}
          (“we”, “our”, “us”) collects, uses, and protects your information when
          you use our website and services available at{" "}
          <span className="text-foreground">listflow.pro</span> (the “Service”).
          By using the Service, you agree to the collection and use of
          information in accordance with this Privacy Policy.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          1. Information We Collect
        </h2>
        <p>We may collect the following types of information:</p>

        <div className="space-y-3">
          <div>
            <p className="font-medium text-foreground">a) Personal Information</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Email address</li>
              <li>Name (if you choose to provide it)</li>
              <li>
                Billing and payment details (processed securely by our payment
                provider)
              </li>
            </ul>
          </div>

          <div>
            <p className="font-medium text-foreground">b) Account &amp; Usage Data</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Account settings and preferences</li>
              <li>
                Connected store information (for example, Etsy store data you
                authorize us to access)
              </li>
              <li>
                Generated content (such as titles, descriptions, and images) and
                automation outputs created through the Service
              </li>
              <li>Logs and activity data related to feature usage</li>
            </ul>
          </div>

          <div>
            <p className="font-medium text-foreground">c) Technical Data</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>IP address</li>
              <li>Browser type, device information, and operating system</li>
              <li>Referring/exit pages and timestamps</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-foreground">
          2. How We Use Your Information
        </h2>
        <p>We use your information to:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Provide, operate, and maintain the Service</li>
          <li>Manage accounts, subscriptions, and customer support</li>
          <li>Process payments and send invoices/receipts</li>
          <li>Improve features, performance, and user experience</li>
          <li>
            Communicate important service notices (for example, security updates
            or changes to policies)
          </li>
          <li>Prevent fraud, abuse, and unauthorized access</li>
        </ul>

        <h2 className="text-lg font-semibold text-foreground">
          3. Payments &amp; Billing (Stripe)
        </h2>
        <p>
          Payments are securely processed by{" "}
          <span className="text-foreground">Stripe</span>, a PCI-DSS compliant
          payment processor.{" "}
          <span className="text-foreground">
            We do not store or process your full credit card details on our
            servers.
          </span>{" "}
          Payment information is handled directly by Stripe in accordance with
          their security and privacy standards.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          4. Cookies &amp; Tracking Technologies
        </h2>
        <p>
          We use cookies and similar technologies to maintain sessions, remember
          preferences, analyze traffic, and improve the Service. You can control
          cookies through your browser settings. Disabling cookies may affect
          certain features of the Service.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          5. Sharing of Information
        </h2>
        <p>
          We do not sell or rent your personal data. We may share information
          only with trusted third parties necessary to operate the Service, such
          as:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Payment processors (for example, Stripe)</li>
          <li>Hosting, infrastructure, and database providers</li>
          <li>Analytics or monitoring tools used to improve reliability</li>
        </ul>
        <p>
          These providers are authorized to use your information only as needed
          to provide services to us and are required to protect it.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          6. Data Retention
        </h2>
        <p>
          We retain personal data only for as long as necessary to provide the
          Service, comply with legal obligations, resolve disputes, and enforce
          our agreements. You may request deletion of your account and
          associated data at any time (subject to legal or operational
          requirements).
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          7. Data Security
        </h2>
        <p>
          We use reasonable technical and organizational measures to protect
          your data. However, no method of transmission over the Internet is
          100% secure, and we cannot guarantee absolute security.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          8. Your Rights
        </h2>
        <p>
          Depending on your location, you may have rights to access, correct, or
          delete your personal data, object to certain processing, or request
          portability. To exercise these rights, contact us at{" "}
          <span className="text-foreground">teoman@listflow.pro</span>.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          9. Children’s Privacy
        </h2>
        <p>
          The Service is not intended for individuals under the age of{" "}
          <span className="text-foreground">18</span>. We do not knowingly
          collect personal data from children.
        </p>

        <h2 className="text-lg font-semibold text-foreground">
          10. Changes to This Privacy Policy
        </h2>
        <p>
          We may update this Privacy Policy from time to time. We will post the
          updated version on this page and update the “Last updated” date above.
        </p>

        <h2 className="text-lg font-semibold text-foreground">11. Contact</h2>
        <p>
          If you have questions about this Privacy Policy, contact us at:
          <br />
          <span className="text-foreground">teoman@listflow.pro</span>
        </p>
      </div>
    </div>
  );
}
