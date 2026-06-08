import React from 'react';
import { cn } from '../../lib/utils';

export function MarqueeAnnouncement({ items = [], duration = '30s', className = '' }) {
  const announcementItems = items.length > 0 ? items : [
    '⚡ 90-Min Express Delivery',
    '🌸 Same-Day Delivery Available',
    '⭐ 17,000+ Five-Star Reviews',
    '🚚 All Counties Covered',
    '📹 Video Approval on Every Order',
  ];

  return (
    <div className={cn('relative w-full overflow-hidden bg-foreground py-3', className)}>
      <div className="flex [--gap:2rem] [--duration:30s]" style={{ '--duration': duration }}>
        {/* First set */}
        <div className="flex min-w-full shrink-0 gap-[--gap] animate-marquee">
          {announcementItems.map((item, index) => (
            <div key={`item-1-${index}`} className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-white text-sm font-medium">{item}</span>
              <span className="text-accent text-lg">✦</span>
            </div>
          ))}
        </div>

        {/* Duplicate for seamless loop */}
        <div className="flex min-w-full shrink-0 gap-[--gap] animate-marquee" aria-hidden>
          {announcementItems.map((item, index) => (
            <div key={`item-2-${index}`} className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-white text-sm font-medium">{item}</span>
              <span className="text-accent text-lg">✦</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MarqueeAnnouncement;
