import { KnowledgeGraph } from '@/features/graph/components/KnowledgeGraph';

export default function GraphPage() {
  return (
    <>
      <div className="page-header">
        <h1>🕸️ Knowledge Graph</h1>
        <p>Visualize connections across your AI conversations</p>
      </div>
      <KnowledgeGraph />
    </>
  );
}
