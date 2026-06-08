import React from 'react';
import { MarqueeAnnouncement } from '../ui';

const ANNOUNCEMENT_ITEMS = [
  '⚡ 90-Min Express Delivery',
  '🌸 Same-Day Delivery Available',
  '⭐ 17,000+ Five-Star Reviews',
  '🚚 All Counties Covered',
  '📹 Video Approval on Every Order',
];

export function AnnouncementBar() {
  return <MarqueeAnnouncement items={ANNOUNCEMENT_ITEMS} duration="30s" />;
}

export default AnnouncementBar;
