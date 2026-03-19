import { ImportDropzone } from '@/features/conversations/components/ImportDropzone';
import { ConversationList } from '@/features/conversations/components/ConversationList';

export default function InboxPage() {
  return (
    <>
      <div className="page-header">
        <h1>📥 Inbox</h1>
        <p>Import and browse your AI conversations</p>
      </div>
      <ImportDropzone />
      <div className="mt-lg">
        <ConversationList />
      </div>
    </>
  );
}
