'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { Loader2, RefreshCw } from 'lucide-react';

interface GraphNode {
  id: string;
  label: string;
  type: 'conversation' | 'person' | 'tool' | 'concept' | 'project';
  metadata?: Record<string, string>;
}

interface GraphEdge {
  id: string;
  source_id: string;
  target_id: string;
  relationship: string;
  weight: number;
}

interface D3Node extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  type: string;
  metadata?: Record<string, string>;
}

interface D3Link extends d3.SimulationLinkDatum<D3Node> {
  relationship: string;
  weight: number;
}

const NODE_COLORS: Record<string, string> = {
  conversation: '#6366f1', // indigo
  person: '#10b981',      // emerald
  tool: '#f59e0b',        // amber
  concept: '#f43f5e',     // rose
  project: '#06b6d4',     // cyan
};

const NODE_SIZES: Record<string, number> = {
  conversation: 8,
  person: 6,
  tool: 6,
  concept: 5,
  project: 7,
};

export function KnowledgeGraph() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [loading, setLoading] = useState(true);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<D3Node | null>(null);

  const fetchGraph = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/graph');
      if (res.ok) {
        const data = await res.json();
        setNodes(data.nodes || []);
        setEdges(data.edges || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGraph();
  }, [fetchGraph]);

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const container = svgRef.current.parentElement;
    const width = container?.clientWidth || 800;
    const height = container?.clientHeight || 600;

    svg.attr('width', width).attr('height', height);

    // Prepare D3 data
    const d3Nodes: D3Node[] = nodes.map((n) => ({ ...n }));
    const nodeMap = new Map(d3Nodes.map((n) => [n.id, n]));

    const d3Links: D3Link[] = edges
      .filter((e) => nodeMap.has(e.source_id) && nodeMap.has(e.target_id))
      .map((e) => ({
        source: e.source_id,
        target: e.target_id,
        relationship: e.relationship,
        weight: e.weight,
      }));

    // Zoom
    const g = svg.append('g');
    svg.call(
      d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.2, 4])
        .on('zoom', (event) => g.attr('transform', event.transform)),
    );

    // Simulation
    const simulation = d3.forceSimulation<D3Node>(d3Nodes)
      .force('link', d3.forceLink<D3Node, D3Link>(d3Links).id((d) => d.id).distance(80))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(20));

    // Edges
    const link = g.append('g')
      .selectAll('line')
      .data(d3Links)
      .join('line')
      .attr('stroke', '#374151')
      .attr('stroke-opacity', 0.5)
      .attr('stroke-width', (d) => Math.max(1, d.weight));

    // Nodes
    const node = g.append('g')
      .selectAll('circle')
      .data(d3Nodes)
      .join('circle')
      .attr('r', (d) => NODE_SIZES[d.type] || 5)
      .attr('fill', (d) => NODE_COLORS[d.type] || '#6b7280')
      .attr('stroke', '#1f2937')
      .attr('stroke-width', 1.5)
      .attr('cursor', 'pointer')
      .on('click', (_event, d) => {
        setSelectedNode(d);
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .call(
        d3.drag<SVGCircleElement, D3Node>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          }) as any,
      );

    // Labels
    const label = g.append('g')
      .selectAll('text')
      .data(d3Nodes)
      .join('text')
      .text((d) => d.label)
      .attr('font-size', 10)
      .attr('fill', '#9ca3af')
      .attr('dx', 12)
      .attr('dy', 4)
      .attr('pointer-events', 'none');

    // Tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d) => (d.source as D3Node).x!)
        .attr('y1', (d) => (d.source as D3Node).y!)
        .attr('x2', (d) => (d.target as D3Node).x!)
        .attr('y2', (d) => (d.target as D3Node).y!);

      node.attr('cx', (d) => d.x!).attr('cy', (d) => d.y!);
      label.attr('x', (d) => d.x!).attr('y', (d) => d.y!);
    });

    return () => {
      simulation.stop();
    };
  }, [nodes, edges]);

  if (loading) {
    return (
      <div className="empty-state">
        <Loader2 className="animate-spin" />
        <p>Loading knowledge graph...</p>
      </div>
    );
  }

  if (nodes.length === 0) {
    return (
      <div className="empty-state">
        <h3>No graph data yet</h3>
        <p>Import conversations and click &quot;Extract Entities&quot; to build your knowledge graph</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {Object.entries(NODE_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center gap-1.5 text-xs text-zinc-400">
              <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
              {type}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500">{nodes.length} nodes · {edges.length} edges</span>
          <button onClick={fetchGraph} className="btn btn-secondary text-xs flex items-center gap-1">
            <RefreshCw size={12} /> Refresh
          </button>
        </div>
      </div>

      {/* Graph */}
      <div className="flex-1 bg-zinc-900/50 rounded-xl border border-zinc-800/50 overflow-hidden relative" style={{ minHeight: 500 }}>
        <svg ref={svgRef} className="w-full h-full" />

        {/* Selected node info */}
        {selectedNode && (
          <div className="absolute bottom-4 left-4 bg-zinc-900/90 backdrop-blur border border-zinc-700/50 rounded-lg p-3 max-w-xs animate-fade-in">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: NODE_COLORS[selectedNode.type] }} />
              <span className="text-sm font-semibold text-white">{selectedNode.label}</span>
            </div>
            <span className="text-xs text-zinc-400">{selectedNode.type}</span>
            {selectedNode.metadata?.title && (
              <p className="text-xs text-zinc-500 mt-1">{selectedNode.metadata.title}</p>
            )}
            <button
              className="text-xs text-zinc-500 mt-2 hover:text-white transition-colors"
              onClick={() => setSelectedNode(null)}
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
