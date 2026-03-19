import { SyncPanel } from '@/features/sync/components/SyncPanel';

export default function SettingsPage() {
  return (
    <>
      <div className="page-header">
        <h1>⚙️ Settings</h1>
        <p>Sync and configuration</p>
      </div>
      <SyncPanel />
    </>
  );
}
