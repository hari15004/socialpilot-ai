import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data Deletion | SocialPilot AI",
  description: "How to request deletion of information associated with SocialPilot AI."
};

export default function DataDeletionPage() {
  return (
    <main className="legal-shell">
      <article className="legal-card">
        <a className="legal-brand" href="/">SocialPilot <b>AI</b></a>
        <p className="legal-eyebrow">PRIVACY CONTROLS</p>
        <h1>Data Deletion Instructions</h1>
        <p className="legal-updated">Last updated: December 4, 2026</p>

        <p>You can request deletion of information associated with your use of SocialPilot AI at any time.</p>

        <h2>How to request deletion</h2>
        <ol>
          <li>Email <a href="mailto:roomslider.in@gmail.com?subject=SocialPilot%20AI%20-%20Data%20Deletion%20Request">roomslider.in@gmail.com</a> with the subject <strong>SocialPilot AI - Data Deletion Request</strong>.</li>
          <li>In the message, provide the Instagram or Facebook account username and, if known, the platform account or Page ID connected to SocialPilot AI.</li>
          <li>Tell us whether you want all associated data deleted or have a specific request.</li>
          <li>We may ask for reasonable confirmation that you control the account before acting on the request. Do not send your password, one-time code, or access token.</li>
        </ol>

        <h2>What happens next</h2>
        <p>We will review the request, identify information associated with the connected account, and delete it where it is held by SocialPilot AI, subject to any information we are legally required to retain. We will contact you if we need clarification and confirm when the request has been handled.</p>

        <h2>Disconnect the social account</h2>
        <p>You can also remove SocialPilot AI's access from the connected platform's business integrations or app settings. Revoking platform access prevents future access through that authorization, but it does not by itself send us a deletion request for information already held by the service.</p>

        <h2>Development status</h2>
        <p>SocialPilot AI is currently under development. Its current Meta webhook endpoint acknowledges valid events but does not currently store webhook message or comment contents. If additional data storage features are introduced, deletion requests will cover the applicable information held by those features.</p>

        <h2>Contact</h2>
        <p>For deletion requests and questions, contact <a href="mailto:roomslider.in@gmail.com">roomslider.in@gmail.com</a>.</p>

        <p className="legal-back"><a href="/">← Back to SocialPilot AI</a></p>
      </article>
    </main>
  );
}
