const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface PasswordResetEmailInput {
  link: string;
  /** How long the link works, in minutes. */
  validForMinutes: number;
}

/** The reset email. Inline styles only, because most mail clients ignore <style> blocks. */
export function passwordResetEmail({ link, validForMinutes }: PasswordResetEmailInput) {
  const href = escapeHtml(link);
  const validity =
    validForMinutes % 60 === 0
      ? `${validForMinutes / 60} hour${validForMinutes === 60 ? '' : 's'}`
      : `${validForMinutes} minutes`;
  const subject = 'Reset your CVForge password';
  const text = [
    'Hi,',
    '',
    'We received a request to reset the password for your CVForge account.',
    `Open this link to choose a new one (it works for ${validity}):`,
    '',
    link,
    '',
    'If you did not ask for this, you can ignore this email. Your password stays the same.',
    '',
    '— CVForge',
  ].join('\n');
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f4f6fb;font-family:Arial,Helvetica,sans-serif;color:#0f1730;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #e3e7f0;border-radius:12px;">
            <tr>
              <td style="padding:32px 28px;">
                <p style="margin:0 0 20px;font-size:20px;font-weight:700;">CVForge</p>
                <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;">Reset your password</h1>
                <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">
                  We received a request to reset the password for your account. Choose a new one with the button below. The link works for ${validity}.
                </p>
                <p style="margin:0 0 24px;">
                  <a href="${href}" style="display:inline-block;padding:12px 22px;background:#0f1730;color:#ffffff;text-decoration:none;border-radius:8px;font-size:15px;font-weight:600;">Reset password</a>
                </p>
                <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#5b6478;">Button not working? Paste this link into your browser:</p>
                <p style="margin:0 0 24px;font-size:13px;line-height:1.5;word-break:break-all;"><a href="${href}" style="color:#2f4bd8;">${href}</a></p>
                <p style="margin:0;font-size:13px;line-height:1.5;color:#5b6478;">If you did not ask for this, you can ignore this email. Your password stays the same.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  return { subject, html, text };
}
