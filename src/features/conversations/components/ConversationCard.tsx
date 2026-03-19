'use client';

import type { Platform } from '@/shared/types/conversation';

interface ConversationCardProps {
  id: string;
  platform: Platform;
  title: string;
  conversationDate: string;
  tags: string[];
  projectId?: string;
  syncedToObsidian: boolean;
  onClick?: () => void;
}

export function ConversationCard({
  platform,
  title,
  conversationDate,
  tags,
  syncedToObsidian,
  onClick,
}: ConversationCardProps) {
  const date = new Date(conversationDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="card card-clickable animate-fade-in" onClick={onClick}>
      <div className="flex-between" style={{ marginBottom: 10 }}>
        <span className={`platform-badge platform-${platform}`}>
          {platform}
        </span>
        <span className="text-xs text-muted">{date}</span>
      </div>
      <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, lineHeight: 1.4 }}>
        {title}
      </h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        {tags.map((tag) => (
          <span key={tag} className="tag tag-default">{tag}</span>
        ))}
        {syncedToObsidian && (
          <span className="tag tag-accent">Synced</span>
        )}
      </div>
    </div>
  );
}
