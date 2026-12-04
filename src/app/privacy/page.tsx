import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | SocialPilot AI",
  description: "How SocialPilot AI handles account, webhook, and social platform data."
};

export default function PrivacyPolicyPage() {
  return (
    <main className="legal-shell">
      <article className="legal-card">
        <a className="legal-brand" href="/">SocialPilot <b>AI</b></a>
        <p className="legal-eyebrow">LEGAL</p>
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: December 4, 2026</p>

        <p>SocialPilot AI is a social media management and automation service operated by the SocialPilot AI project. This policy explains how information is handled when an account owner connects a supported social media account or uses the service.</p>

        <h2>1. Information we may process</h2>
        <ul>
          <li>Account and profile information made available by a connected platform, such as account identifiers, username, profile details, and page or account identifiers.</li>
          <li>Content and interaction data needed for enabled features, such as post or reel identifiers, captions, comments, messages, and webhook event metadata.</li>
          <li>Authentication and permission information, including access tokens, which are used only to connect to the platform and must be kept confidential.</li>
          <li>Information you provide directly, such as post-specific product facts, FAQs, prices, availability, and reply instructions.</li>
          <li>Basic technical and diagnostic information needed to secure and operate the service.</li>
        </ul>

        <h2>2. How information is used</h2>
        <p>Information is used to connect accounts you authorize, receive and process platform events, display relevant conversations, match comments to the correct post, prepare or send replies you enable, provide analytics where authorized, maintain security, and troubleshoot the service. Replies must rely on facts supplied or verified by the account owner; the service should not invent prices, stock, delivery details, or policies.</p>

        <h2>3. Current development status</h2>
        <p>SocialPilot AI is under development. The current Meta webhook endpoint verifies webhook requests and acknowledges valid events; it does not currently save webhook message or comment contents or automatically send replies. Features described in this policy may become available only after they are implemented, tested, and enabled by the account owner.</p>

        <h2>4. Sharing and service providers</h2>
        <p>SocialPilot AI does not sell personal information. Data may be processed by the social platform you connect and by infrastructure providers used to host and operate the service, only as needed for the relevant functionality. The service does not use scraping, session-cookie collection, or unofficial platform access methods.</p>

        <h2>5. Retention and security</h2>
        <p>Information should be retained only for as long as needed to provide enabled features, meet legitimate operational needs, or comply with law. Reasonable technical and organizational safeguards are used to protect information. No internet service can guarantee absolute security. Never send passwords, one-time codes, or access tokens by email or support message.</p>

        <h2>6. Your choices and deletion</h2>
        <p>You control which social accounts you connect and which permissions you grant. You can revoke access through the relevant platform settings. To request deletion of information associated with SocialPilot AI, follow the instructions on our <a href="/data-deletion">Data Deletion page</a> or contact us using the details below.</p>

        <h2>7. Children</h2>
        <p>SocialPilot AI is intended for business and professional account management and is not designed for children under 13. We do not knowingly seek to collect personal information from children.</p>

        <h2>8. Changes to this policy</h2>
        <p>This policy may be updated as the service changes. The latest version and its effective date will be published on this page.</p>

        <h2>9. Contact</h2>
        <p>For privacy questions or requests, contact <a href="mailto:roomslider.in@gmail.com">roomslider.in@gmail.com</a>.</p>

        <p className="legal-back"><a href="/">← Back to SocialPilot AI</a></p>
      </article>
    </main>
  );
}
