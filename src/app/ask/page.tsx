import { AskBrain } from '@/features/assistant/components/AskBrain';

export default function AskPage() {
  return (
    <>
      <div className="page-header">
        <h1>🧠 Ask Your Brain</h1>
        <p>Ask anything about your past AI conversations</p>
      </div>
      <AskBrain />
    </>
  );
}
