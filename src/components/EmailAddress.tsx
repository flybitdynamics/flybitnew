/**
 * The company email, wrapped in Cloudflare's email_off markers so its Email Obfuscation leaves it as a
 * plain address (it would otherwise turn it into a /cdn-cgi/l/email-protection link that search
 * engines see as a broken page).
 */
export const COMPANY_EMAIL = 'flybitdynamics@gmail.com';

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** The address as plain text. */
export function EmailText() {
  return <span dangerouslySetInnerHTML={{ __html: `<!--email_off-->${COMPANY_EMAIL}<!--/email_off-->` }} />;
}

/** A mailto link; the label is the address unless one is given. */
export function EmailLink({ className = '', label }: { className?: string; label?: string }) {
  const text = attr(label ?? COMPANY_EMAIL);
  return (
    <span
      dangerouslySetInnerHTML={{
        __html: `<!--email_off--><a href="mailto:${COMPANY_EMAIL}" class="${attr(className)}">${text}</a><!--/email_off-->`,
      }}
    />
  );
}
