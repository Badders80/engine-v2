export const step0Copy = {
  section: 'Digital syndication',
  eyebrow: 'Available',
  heading: 'Own The Experience',
  completedHeading: 'Campaign completed',
  leaseExpiryLabel: 'Lease expiry',
  monthlyFeeLabel: 'Monthly fee',
  investorReturnLabel: 'Investor return',
  investorReturnDescription: 'of gross stakes won*',
  stableAccessTitle: 'Stable Access',
  stableAccessBody: 'Behind-the-scenes stable visits and trackside privileges.',
  trainerUpdatesTitle: 'Trainer Updates',
  trainerUpdatesBody: (trainer: string | null) =>
    trainer
      ? `Regular audio and video reports from trainer ${trainer}.`
      : 'Regular audio and video reports from the trainer.',
  primaryAction: 'Become an Owner',
  completedBody: 'This campaign has concluded. No ownership stake is available.',
  comingSoonBody:
    'This horse is on the stable list ahead of the offer. Leave your email and we will send the campaign details when they open.',
  legalCue:
    '* For full investment details, see the Product Disclosure Statement and Syndicate Agreement.',
} as const
