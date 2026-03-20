'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Inbox, Search, FolderKanban, Network, Brain, Settings } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Inbox', icon: Inbox },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/graph', label: 'Graph', icon: Network },
  { href: '/ask', label: 'Ask', icon: Brain },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1>EchoMind</h1>
        <p>Your AI Conversation Memory</p>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
