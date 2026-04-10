import React from 'react';
import { Bone } from '../../hooks/useSpriteEngine';
import { v4 as uuidv4 } from 'uuid';

interface RigPanelProps {
  bones: Record<string, Bone>;
  selectedBoneId: string | null;
  addBone: (bone: Bone) => void;
  updateBone: (id: string, updates: Partial<Bone>) => void;
}

const RigPanel: React.FC<RigPanelProps> = ({ bones, selectedBoneId, addBone, updateBone }) => {
  const selectedBone = selectedBoneId ? bones[selectedBoneId] : null;

  const handleAddBone = () => {
    const fresh: Bone = {
      id: uuidv4(),
      name: `Bone ${Object.keys(bones).length + 1}`,
      parentId: selectedBoneId,
      localX: selectedBone ? selectedBone.length : 100,
      localY: 0,
      localAngle: 0,
      length: 50,
      color: '#7c3aed'
    };
    addBone(fresh);
  };

  return (
    <div className="panel-content" id="rigPanel">
      <div className="panel-header">
        <div className="panel-header-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M12 18v-6"/><path d="M9 15h6"/></svg>
        </div>
        <div>
          <div className="panel-title">Skeletal Rig</div>
          <div className="panel-subtitle">IK & BONE TOOLS</div>
        </div>
      </div>

      <div className="panel-actions mb-4">
        <button className="btn btn-primary btn-full shadow-lg" onClick={handleAddBone}>
          + Add New Bone
        </button>
      </div>

      {selectedBone ? (
        <div className="option-group active">
          <label className="option-group-label">Bone Inspector: {selectedBone.name}</label>
          <div className="space-y-3 mt-2">
            <div>
              <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Name</label>
              <input 
                type="text" 
                className="btn btn-outline btn-full text-left" 
                value={selectedBone.name}
                onChange={(e) => updateBone(selectedBoneId!, { name: e.target.value })}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Length</label>
                <input 
                  type="number" 
                  className="btn btn-outline btn-full text-left" 
                  value={selectedBone.length}
                  onChange={(e) => updateBone(selectedBoneId!, { length: parseInt(e.target.value) || 10 })}
                />
              </div>
              <div>
                <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Color</label>
                <input 
                  type="color" 
                  className="w-full h-[34px] bg-transparent border-none cursor-pointer p-0" 
                  value={selectedBone.color}
                  onChange={(e) => updateBone(selectedBoneId!, { color: e.target.value })}
                />
              </div>
            </div>
            
            <div className="p-3 bg-zinc-900/50 rounded-lg border border-zinc-800">
              <div className="text-[10px] text-zinc-500 mb-2">PARENT ID</div>
              <div className="text-xs font-mono text-zinc-400 truncate">{selectedBone.parentId || 'None (Root)'}</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-zinc-600 italic text-sm">
          Select a bone on canvas to inspect
        </div>
      )}

      <div className="mt-8">
        <label className="option-group-label mb-2 block">Rig Presets</label>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn btn-outline text-xs py-2">Humanoid</button>
          <button className="btn btn-outline text-xs py-2">Quadruped</button>
        </div>
      </div>
    </div>
  );
};

export default RigPanel;
