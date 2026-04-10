import React from 'react';
import { SMNode, SMTransition } from '../../hooks/useSpriteEngine';
import { v4 as uuidv4 } from 'uuid';

interface StateMachinePanelProps {
  nodes: SMNode[];
  transitions: SMTransition[];
  addSmNode: (node: SMNode) => void;
  addSmTransition: (transition: SMTransition) => void;
  updateSmNode: (id: string, updates: Partial<SMNode>) => void;
}

const StateMachinePanel: React.FC<StateMachinePanelProps> = ({ 
  nodes, transitions, addSmNode, addSmTransition, updateSmNode 
}) => {
  const handleAddState = () => {
    const name = prompt('State Name:');
    if (!name) return;
    const node: SMNode = {
      id: uuidv4(),
      name,
      tag: name.toLowerCase(),
      x: 50 + (nodes.length % 3) * 150,
      y: 50 + Math.floor(nodes.length / 3) * 100,
      loop: true,
      color: '#7c3aed'
    };
    addSmNode(node);
  };

  const handleAutoGenerate = () => {
    // Logic to auto-connect Idle, Walk, Hurt, Death if they exist
    const byName = nodes.reduce((acc, n) => ({ ...acc, [n.name.toLowerCase()]: n.id }), {} as Record<string, string>);
    
    // Example: Any -> Hurt on 'on_hit'
    if (byName.hurt) {
      nodes.forEach(n => {
        if (n.name.toLowerCase() !== 'hurt' && n.name.toLowerCase() !== 'death') {
          addSmTransition({ from_id: n.id, to_id: byName.hurt, condition: 'on_hit' });
        }
      });
    }
    // Example: Hurt -> Idle on 'anim_end'
    if (byName.hurt && byName.idle) {
      addSmTransition({ from_id: byName.hurt, to_id: byName.idle, condition: 'anim_end' });
    }
  };

  const handleExport = () => {
    const data = {
      states: nodes.map(n => ({ id: n.id, name: n.name, animation: n.tag, loop: n.loop })),
      transitions: transitions.map(t => ({
        from: nodes.find(n => n.id === t.from_id)?.name,
        to: nodes.find(n => n.id === t.to_id)?.name,
        condition: t.condition
      })),
      meta: { tool: 'SpriteStudio', version: '2.0-Alpha' }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'state_machine.json';
    a.click();
  };

  return (
    <div className="panel-content" id="asmPanel">
      <div className="panel-header">
        <div className="panel-header-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2"><path d="M5 3v4M19 17v4M21 3l-2 2-2-2M7 21l-2-2-2 2M9 13H5l2-2-2-2h4M19 13h-4l2-2-2-2h4M12 21v-4M12 7V3"/></svg>
        </div>
        <div>
          <div className="panel-title">Animation Logic</div>
          <div className="panel-subtitle">STATE MACHINE GRAPH</div>
        </div>
      </div>

      <div className="panel-actions mb-4 grid grid-cols-1 gap-2">
        <button className="btn btn-primary btn-full shadow-lg" onClick={handleAddState}>
          + Add New State
        </button>
        <button className="btn btn-outline btn-full text-[10px]" onClick={handleAutoGenerate}>
          Auto-Link Standard Patterns
        </button>
      </div>

      <div className="mt-8 space-y-6">
        <div>
          <label className="option-group-label mb-2 block uppercase text-xs tracking-widest text-zinc-500">States ({nodes.length})</label>
          <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1 custom-scrollbar">
            {nodes.map(n => (
              <div key={n.id} className="flex items-center gap-2 p-2 rounded bg-zinc-900/50 border border-zinc-700/50">
                <div className="w-2 h-2 rounded-full" style={{ background: n.color }}></div>
                <div className="text-[10px] uppercase font-bold text-zinc-300 flex-1">{n.name}</div>
                <div className="text-[9px] text-zinc-500 font-mono">[{n.tag}]</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="option-group-label mb-2 block uppercase text-xs tracking-widest text-zinc-500">Transitions ({transitions.length})</label>
          <div className="space-y-1 max-h-[150px] overflow-y-auto pr-1 custom-scrollbar">
            {transitions.map((t, i) => (
              <div key={i} className="text-[10px] text-zinc-400 p-1 border-b border-zinc-800/50 flex items-center justify-between">
                <span>{nodes.find(n => n.id === t.from_id)?.name} → {nodes.find(n => n.id === t.to_id)?.name}</span>
                <span className="text-[9px] text-zinc-600 bg-zinc-800 px-1 rounded">{t.condition}</span>
              </div>
            ))}
          </div>
        </div>

        <button className="btn btn-outline btn-full flex items-center justify-center gap-2 text-xs" onClick={handleExport}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
          Export logic JSON
        </button>
      </div>
    </div>
  );
};

export default StateMachinePanel;
