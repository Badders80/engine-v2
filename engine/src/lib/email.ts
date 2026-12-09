/**
 * The transactional emails sent by the engine, and no others.
 * PLAN.md step 9 (`OUTCOME.md:74`, `PLAN.md:234-238`, `:317`, `:343`,
 * `engine/OPERATIONS.md:195-204`).
 *
 * Strictly closed over `EMAIL_KINDS`:
 *   1. `buyer_sale_written`        — to the buyer (`sale.email`), with stake, amount, and MyStable link
 *   2. `buyer_kyc_failed`          — to the buyer (`account.email`) when Stripe Identity fails/cancels
 *   3. `founder_sale_succeeded`    — to the founder (`sender.founderEmail`) when a new sale is written
 *   4. `founder_kyc_failed`        — to the founder (`sender.founderEmail`) with the KYC lead,
 *                                    provider reference and failure reason
 *   5. `founder_our_fault_failure` — to the founder (`sender.founderEmail`) when checkout or webhook
 *                                    fails for a reason that is ours (never on card decline,
 *                                    expired checkout, or buyer validation rejection)
 *
 * Uses HTTP API transport configured via `ENGINE_EMAIL_*` / `ENGINE_FOUNDER_EMAIL` in production
 * and an in-memory recorder in hermetic tests. Zero Gmail SMTP is used anywhere.
 */

import type { AccountRow, SaleRow } from './purchaseStore'
import { EMAIL_MONOGRAM_PNG_BASE64, EMAIL_SIGNATURE_PNG_BASE64 } from './emailAssets'

export const EMAIL_KINDS = [
  'buyer_sale_written',
  'buyer_kyc_failed',
  'founder_sale_succeeded',
  'founder_kyc_failed',
  'founder_our_fault_failure',
] as const

export type EmailKind = (typeof EMAIL_KINDS)[number]

export const MYSTABLE_URL = 'https://www.evolutionstables.nz/mystable'

export const ENGINE_EMAIL_API_URL_ENV = 'ENGINE_EMAIL_API_URL'
export const ENGINE_EMAIL_API_KEY_ENV = 'ENGINE_EMAIL_API_KEY'
export const ENGINE_EMAIL_FROM_ENV = 'ENGINE_EMAIL_FROM'
export const ENGINE_FOUNDER_EMAIL_ENV = 'ENGINE_FOUNDER_EMAIL'

export type EmailAttachment = {
  filename: string
  contentType: string
  contentId: string
  contentBase64: string
}

export type EmailMessage = {
  kind: EmailKind
  to: string
  subject: string
  text: string
  html?: string
  attachments?: EmailAttachment[]
}

export interface EmailSender {
  readonly founderEmail: string
  send(message: EmailMessage): Promise<{ resendMessageId: string | null }>
}

export type InMemoryEmailSender = EmailSender & {
  readonly sent: EmailMessage[]
}

export type EmailDispatchInput =
  | {
      kind: 'buyer_sale_written'
      sale: SaleRow
      horseLegalName: string
    }
  | {
      kind: 'buyer_kyc_failed'
      account: AccountRow
    }
  | {
      kind: 'founder_sale_succeeded'
      sale: SaleRow
      horseLegalName: string
    }
  | {
      kind: 'founder_kyc_failed'
      account: AccountRow
      horseLegalName: string
      stake: string
      identitySessionId: string
      errorCode: string | null
      errorReason: string | null
    }
  | {
      kind: 'founder_our_fault_failure'
      stage: 'checkout' | 'webhook'
      reason: string
    }

function requireEmailAddress(value: string, label: string): string {
  const trimmed = value.trim()
  if (trimmed === '' || !trimmed.includes('@')) {
    throw new Error(`${label} must be a non-empty email address`)
  }
  return trimmed
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function buyerEmailAttachments(): EmailAttachment[] {
  return [
    {
      filename: 'signature.png',
      contentType: 'image/png',
      contentId: 'signature-image',
      contentBase64: EMAIL_SIGNATURE_PNG_BASE64,
    },
    {
      filename: 'monogram-footer.png',
      contentType: 'image/png',
      contentId: 'monogram-footer',
      contentBase64: EMAIL_MONOGRAM_PNG_BASE64,
    },
  ]
}

function renderBuyerEmailHtml(input: {
  preheader: string
  heading: string
  bodyHtml: string
}): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(input.heading)}</title>
</head>
<body style="margin:0;padding:0;background:#f3efe7;color:#27231e;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(input.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3efe7;">
    <tr>
      <td align="center" style="padding:28px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf8;border:1px solid #ded6c8;border-radius:18px;overflow:hidden;">
          <tr>
            <td style="padding:30px 30px 10px;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:0.18em;color:#9b733d;">EVOLUTION STABLES</div>
              <h1 style="margin:14px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;font-weight:400;color:#1f1c18;">${escapeHtml(input.heading)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 30px 26px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:15px;line-height:1.65;color:#302c27;">
              ${input.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:0 30px 28px;">
              <img src="cid:signature-image" width="156" alt="Alex Baddeley signature" style="display:block;width:156px;height:auto;border:0;">
            </td>
          </tr>
          <tr>
            <td style="padding:18px 30px 24px;border-top:1px solid #e8e0d4;">
              <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                <td width="44" valign="middle"><img src="cid:monogram-footer" width="32" height="32" alt="" style="display:block;width:32px;height:32px;border:0;"></td>
                <td valign="middle" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:11px;line-height:1.5;color:#746c61;">Evolution Stables<br>Digital syndication for thoroughbred ownership</td>
              </tr></table>
            </td>
          </tr>
        </table>
        <p style="margin:14px auto 0;max-width:520px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:10px;line-height:1.5;color:#8a8175;text-align:center;">This transactional email was sent by Evolution Stables.</p>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export function buildBuyerSaleWrittenEmail(input: {
  sale: SaleRow
  horseLegalName: string
}): EmailMessage {
  const to = requireEmailAddress(input.sale.email, 'sale.email')
  const stake = `${input.sale.stake}%`
  const amount = `$${input.sale.amount} NZD`
  return {
    kind: 'buyer_sale_written',
    to,
    subject: `Evolution Stables — Your ${stake} stake in ${input.horseLegalName}`,
    text: [
      `Kia ora ${input.sale.printedName},`,
      '',
      `Your purchase in ${input.horseLegalName} has been recorded.`,
      `Stake: ${stake}`,
      `Amount paid: ${amount}`,
      '',
      `View your stake and signed documents in MyStable: ${MYSTABLE_URL}`,
    ].join('\n'),
    html: renderBuyerEmailHtml({
      preheader: `Your ${stake} stake in ${input.horseLegalName} is recorded.`,
      heading: `Your ${stake} stake is recorded`,
      bodyHtml: [
        `<p style="margin:0 0 16px;">Kia ora ${escapeHtml(input.sale.printedName)},</p>`,
        `<p style="margin:0 0 20px;">Your purchase in <strong>${escapeHtml(input.horseLegalName)}</strong> has been recorded.</p>`,
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;border:1px solid #e2d9ca;border-radius:12px;background:#f8f4ec;">',
        '<tr><td style="padding:14px 16px;font-size:12px;color:#7d7468;">Stake</td><td align="right" style="padding:14px 16px;font-size:14px;font-weight:600;color:#24211d;">' + escapeHtml(stake) + '</td></tr>',
        '<tr><td style="padding:14px 16px;border-top:1px solid #e2d9ca;font-size:12px;color:#7d7468;">Amount paid</td><td align="right" style="padding:14px 16px;border-top:1px solid #e2d9ca;font-size:14px;font-weight:600;color:#24211d;">' + escapeHtml(amount) + '</td></tr>',
        '</table>',
        `<p style="margin:0 0 20px;"><a href="${escapeHtml(MYSTABLE_URL)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#1f1c18;color:#fffdf8;text-decoration:none;font-weight:600;">View your stake in MyStable</a></p>`,
        '<p style="margin:0;font-size:12px;color:#7d7468;">Your signed Investor Pack is available in MyStable.</p>',
      ].join(''),
    }),
    attachments: buyerEmailAttachments(),
  }
}

export function buildBuyerKycFailedEmail(input: { account: AccountRow }): EmailMessage {
  const to = requireEmailAddress(input.account.email, 'account.email')
  return {
    kind: 'buyer_kyc_failed',
    to,
    subject: 'Evolution Stables — Identity verification could not be completed',
    text: [
      `Kia ora ${input.account.fullName},`,
      '',
      'We could not complete your identity verification with your New Zealand driver licence or passport.',
      'Your purchase has not proceeded to payment and no charge has been made.',
      'Evolution Stables has been notified and will review what happened.',
    ].join('\n'),
    html: renderBuyerEmailHtml({
      preheader: 'Your identity check could not be completed. No payment was taken.',
      heading: 'Identity verification needs attention',
      bodyHtml: [
        `<p style="margin:0 0 16px;">Kia ora ${escapeHtml(input.account.fullName)},</p>`,
        '<div style="margin:0 0 20px;padding:16px 18px;border:1px solid #d7b56d;border-radius:12px;background:#fbf5e8;color:#4e3d22;">',
        '<p style="margin:0;font-weight:600;">We could not complete your identity check.</p>',
        '<p style="margin:6px 0 0;font-size:13px;">No payment was taken and your purchase has not proceeded.</p>',
        '</div>',
        '<p style="margin:0 0 16px;">We tried to verify your New Zealand driver licence or passport. Evolution Stables has been notified and will review what happened.</p>',
        '<p style="margin:0;font-size:12px;color:#7d7468;">If you need help, contact support@evolutionstables.nz.</p>',
      ].join(''),
    }),
    attachments: buyerEmailAttachments(),
  }
}

export function buildFounderKycFailedEmail(
  input: {
    account: AccountRow
    horseLegalName: string
    stake: string
    identitySessionId: string
    errorCode: string | null
    errorReason: string | null
  },
  sender: EmailSender,
): EmailMessage {
  const to = requireEmailAddress(sender.founderEmail, 'sender.founderEmail')
  const sessionUrl = input.identitySessionId
    ? `https://dashboard.stripe.com/identity/verification-sessions/${encodeURIComponent(input.identitySessionId)}`
    : 'not captured'
  return {
    kind: 'founder_kyc_failed',
    to,
    subject: `KYC review needed — ${input.account.fullName}`,
    text: [
      'Stage: KYC',
      `Investor: ${input.account.fullName} <${input.account.email}>`,
      `Account ID: ${input.account.id}`,
      `Horse: ${input.horseLegalName || 'not captured'}`,
      `Stake: ${input.stake ? (input.stake.endsWith('%') ? input.stake : `${input.stake}%`) : 'not captured'}`,
      `Stripe Identity session: ${input.identitySessionId || 'not captured'}`,
      `Stripe error code: ${input.errorCode ?? 'not provided'}`,
      `Stripe reason: ${input.errorReason ?? 'not provided'}`,
      `Stripe review: ${sessionUrl}`,
      'No identity document, image or selfie data is included in this email.',
      'Follow-up and any manual KYC decision are outside the product flow.',
    ].join('\n'),
  }
}

export function buildFounderSaleSucceededEmail(
  input: { sale: SaleRow; horseLegalName: string },
  sender: EmailSender,
): EmailMessage {
  const to = requireEmailAddress(sender.founderEmail, 'sender.founderEmail')
  return {
    kind: 'founder_sale_succeeded',
    to,
    subject: `Sale succeeded — ${input.horseLegalName} (${input.sale.stake}%)`,
    text: [
      `Horse: ${input.horseLegalName}`,
      `Buyer: ${input.sale.printedName} <${input.sale.email}>`,
      `Stake: ${input.sale.stake}%`,
      `Amount: $${input.sale.amount} NZD`,
      `Stripe Session ID: ${input.sale.stripeSessionId}`,
    ].join('\n'),
  }
}

export function buildFounderOurFaultFailureEmail(
  input: { stage: 'checkout' | 'webhook'; reason: string },
  sender: EmailSender,
): EmailMessage {
  const to = requireEmailAddress(sender.founderEmail, 'sender.founderEmail')
  return {
    kind: 'founder_our_fault_failure',
    to,
    subject: `Engine ${input.stage} failure — action required`,
    text: [
      `Stage: ${input.stage}`,
      `Reason: ${input.reason}`,
      'No sale row was left standing.',
    ].join('\n'),
  }
}

export async function sendEngineEmail(
  input: EmailDispatchInput,
  sender: EmailSender,
): Promise<{ message: EmailMessage; resendMessageId: string | null }> {
  const rawKind = (input as { kind: string }).kind
  if (!(EMAIL_KINDS as readonly string[]).includes(rawKind)) {
    throw new Error(
      `Refusing to send unrecognised email kind '${rawKind}'; only the five EMAIL_KINDS are permitted`,
    )
  }

  let message: EmailMessage
  switch (input.kind) {
    case 'buyer_sale_written':
      message = buildBuyerSaleWrittenEmail({
        sale: input.sale,
        horseLegalName: input.horseLegalName,
      })
      break
    case 'buyer_kyc_failed':
      message = buildBuyerKycFailedEmail({ account: input.account })
      break
    case 'founder_sale_succeeded':
      message = buildFounderSaleSucceededEmail(
        { sale: input.sale, horseLegalName: input.horseLegalName },
        sender,
      )
      break
    case 'founder_kyc_failed':
      message = buildFounderKycFailedEmail(
        {
          account: input.account,
          horseLegalName: input.horseLegalName,
          stake: input.stake,
          identitySessionId: input.identitySessionId,
          errorCode: input.errorCode,
          errorReason: input.errorReason,
        },
        sender,
      )
      break
    case 'founder_our_fault_failure':
      message = buildFounderOurFaultFailureEmail(
        { stage: input.stage, reason: input.reason },
        sender,
      )
      break
  }

  const receipt = await sender.send(message)
  return { message, resendMessageId: receipt.resendMessageId }
}

export function createInMemoryEmailSender(
  founderEmail: string = 'founder@evolutionstables.nz',
): InMemoryEmailSender {
  const validatedFounderEmail = requireEmailAddress(founderEmail, 'founderEmail')
  const sent: EmailMessage[] = []
  return {
    founderEmail: validatedFounderEmail,
    sent,
    async send(message: EmailMessage) {
      if (!(EMAIL_KINDS as readonly string[]).includes(message.kind)) {
        throw new Error(`Invalid email kind '${String(message.kind)}'`)
      }
      sent.push({ ...message })
      return { resendMessageId: `memory-${sent.length}` }
    },
  }
}

export function createEmailSenderFromEnv(
  env: Record<string, string | undefined> = process.env,
): EmailSender {
  const apiUrl = (env[ENGINE_EMAIL_API_URL_ENV] ?? '').trim()
  const apiKey = (env[ENGINE_EMAIL_API_KEY_ENV] ?? '').trim()
  const fromAddress = (env[ENGINE_EMAIL_FROM_ENV] ?? '').trim()
  const founderEmail = (env[ENGINE_FOUNDER_EMAIL_ENV] ?? '').trim()

  const missing: string[] = []
  if (apiUrl === '') missing.push(ENGINE_EMAIL_API_URL_ENV)
  if (apiKey === '') missing.push(ENGINE_EMAIL_API_KEY_ENV)
  if (fromAddress === '') missing.push(ENGINE_EMAIL_FROM_ENV)
  if (founderEmail === '') missing.push(ENGINE_FOUNDER_EMAIL_ENV)

  if (missing.length > 0) {
    throw new Error(`Missing required email environment variables: ${missing.join(', ')}`)
  }

  const validatedFrom = requireEmailAddress(fromAddress, ENGINE_EMAIL_FROM_ENV)
  const validatedFounder = requireEmailAddress(founderEmail, ENGINE_FOUNDER_EMAIL_ENV)

  return {
    founderEmail: validatedFounder,
    async send(message: EmailMessage) {
      if (!(EMAIL_KINDS as readonly string[]).includes(message.kind)) {
        throw new Error(`Invalid email kind '${String(message.kind)}'`)
      }
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: validatedFrom,
          to: message.to,
          subject: message.subject,
          text: message.text,
          ...(message.html === undefined ? {} : { html: message.html }),
          ...(message.attachments === undefined
            ? {}
            : {
                attachments: message.attachments.map((attachment) => ({
                  filename: attachment.filename,
                  content: attachment.contentBase64,
                  content_type: attachment.contentType,
                  content_id: attachment.contentId,
                })),
              }),
          kind: message.kind,
        }),
      })

      if (!response.ok) {
        const detail = await response.text().catch(() => '')
        throw new Error(
          `Email dispatch (${message.kind}) failed with HTTP ${response.status}${detail ? `: ${detail}` : ''}`,
        )
      }

      const body = (await response.json().catch(() => null)) as { id?: unknown } | null
      return { resendMessageId: typeof body?.id === 'string' ? body.id : null }
    },
  }
}

/**
 * Defers email-environment validation until a message is actually sent.
 * Identity and non-email Checkout work must not fail merely because Sprint 04
 * has deliberately excluded automated email from this isolated environment.
 */
export function createLazyEmailSenderFromEnv(
  env: Record<string, string | undefined> = process.env,
): EmailSender {
  return {
    get founderEmail() {
      return createEmailSenderFromEnv(env).founderEmail
    },
    async send(message) {
      return createEmailSenderFromEnv(env).send(message)
    },
  }
}
