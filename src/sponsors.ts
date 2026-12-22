// Sponsor slots. Each slot is ONE word on a button, like the shortcut keys and logo on a real remote.
// To sell a slot: change the word, the color, and the link. No server, no cost.
// Keep the "Sponsored" label in the layout, ads must be clearly marked as ads.

export type Sponsor = { word: string; color: string; url?: string };
export type SponsorSet = { slots: Sponsor[]; wordmark?: Sponsor };

const OWN: Sponsor[] = [
  { word: 'Comediq', color: '#2563EB', url: 'https://comediq.com' },
  { word: 'ComediqMedia', color: '#0EA5E9', url: 'https://comediqmedia.com' },
  { word: 'ShowTN', color: '#F59E0B', url: 'https://showtn.com' },
  { word: 'BallotPolicies', color: '#10B981', url: 'https://ballotpolicies.com' },
];

export const SPONSORS: Record<'firetv' | 'roku' | 'samsung', SponsorSet> = {
  firetv: { slots: OWN, wordmark: { word: 'Sponsor', color: '#FF7A1A' } },
  roku: { slots: OWN, wordmark: { word: 'Sponsor', color: '#FF7A1A' } },
  samsung: { slots: OWN },
};

// Where "Submit your ad bid here" goes. Change this one line to point at your real bid page.
export const BID_URL = 'https://comediqmedia.com';
