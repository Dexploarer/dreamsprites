import { useState, useCallback, useRef } from 'react';
import { Bone, IKChain } from './useSpriteEngine';

interface RigEditorProps {
  bones: Record<string, Bone>;
  ikChains: IKChain[];
  selectedBoneId: string | null;
  currentFrame: number;
  mouseToNatural: (e: React.MouseEvent | MouseEvent) => { x: number; y: number };
  getBoneWorldTransform: (id: string) => { x: number; y: number; angle: number };
  updateBone: (id: string, updates: Partial<Bone>) => void;
  updatePose: (frame: number, boneId: string, updates: any) => void;
}

export const useRigEditor = ({
  bones,
  ikChains,
  selectedBoneId,
  currentFrame,
  mouseToNatural,
  getBoneWorldTransform,
  updateBone,
  updatePose
}: RigEditorProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragTypeRef = useRef<'rotate' | 'move' | 'ik' | null>(null);
  const dragStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const dragStartValueRef = useRef<number | { x: number; y: number } | null>(null);

  const getBoneAtPos = useCallback((pos: { x: number; y: number }) => {
    // Check joints first (root diamond)
    for (const id in bones) {
      const w = getBoneWorldTransform(id);
      const dist = Math.sqrt(Math.pow(pos.x - w.x, 2) + Math.pow(pos.y - w.y, 2));
      if (dist < 8) return { id, type: 'root' };
    }
    // Check tips
    for (const id in bones) {
      const bone = bones[id];
      const w = getBoneWorldTransform(id);
      const tipX = w.x + Math.cos(w.angle) * bone.length;
      const tipY = w.y + Math.sin(w.angle) * bone.length;
      const dist = Math.sqrt(Math.pow(pos.x - tipX, 2) + Math.pow(pos.y - tipY, 2));
      if (dist < 8) return { id, type: 'tip' };
    }
    return null;
  }, [bones, getBoneWorldTransform]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const pos = mouseToNatural(e);
    const hit = getBoneAtPos(pos);

    if (hit) {
      setIsDragging(true);
      dragStartPosRef.current = pos;
      
      const bone = bones[hit.id];
      if (hit.type === 'root') {
        dragTypeRef.current = 'move';
        dragStartValueRef.current = { x: bone.localX, y: bone.localY };
      } else {
        dragTypeRef.current = 'rotate';
        dragStartValueRef.current = bone.localAngle;
      }
      // Update selected bone
      updateBone(hit.id, {}); // Trigger selection update in parent
    }
  }, [mouseToNatural, getBoneAtPos, bones, updateBone]);

  const solveIK = useCallback((chainId: string, targetPos: { x: number, y: number }) => {
    // CCD Solver implementation ported from app.js
    const chain = ikChains.find(c => c.id === chainId);
    if (!chain) return;

    // Iterative CCD solve
    for (let iter = 0; iter < 10; iter++) {
      for (let i = chain.boneIds.length - 1; i >= 0; i--) {
        const boneId = chain.boneIds[i];
        const bone = bones[boneId];
        const root = getBoneWorldTransform(boneId);
        const tip = getBoneWorldTransform(chain.boneIds[chain.boneIds.length - 1]);
        const tipX = tip.x + Math.cos(tip.angle) * bones[chain.boneIds[chain.boneIds.length - 1]].length;
        const tipY = tip.y + Math.sin(tip.angle) * bones[chain.boneIds[chain.boneIds.length - 1]].length;

        const currentVec = { x: tipX - root.x, y: tipY - root.y };
        const targetVec = { x: targetPos.x - root.x, y: targetPos.y - root.y };

        const currentAngle = Math.atan2(currentVec.y, currentVec.x);
        const targetAngle = Math.atan2(targetVec.y, targetVec.x);
        
        let deltaAngle = targetAngle - currentAngle;
        // Keep delta minimal
        if (deltaAngle > Math.PI) deltaAngle -= Math.PI * 2;
        if (deltaAngle < -Math.PI) deltaAngle += Math.PI * 2;
        
        const newLocalAngle = bone.localAngle + deltaAngle;
        updatePose(currentFrame, boneId, { localAngle: newLocalAngle });
      }
    }
  }, [ikChains, bones, getBoneWorldTransform, updatePose, currentFrame]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !selectedBoneId || !dragStartPosRef.current) return;
    
    const pos = mouseToNatural(e);
    
    if (dragTypeRef.current === 'move') {
      const startVal = dragStartValueRef.current as { x: number, y: number };
      const dx = pos.x - dragStartPosRef.current.x;
      const dy = pos.y - dragStartPosRef.current.y;
      updateBone(selectedBoneId, { localX: startVal.x + dx, localY: startVal.y + dy });
    } else if (dragTypeRef.current === 'rotate') {
      const root = getBoneWorldTransform(selectedBoneId);
      const angle = Math.atan2(pos.y - root.y, pos.x - root.x);
      
      // If parent exists, angle must be relative to parent
      const bone = bones[selectedBoneId];
      let relAngle = angle;
      if (bone.parentId) {
        const pw = getBoneWorldTransform(bone.parentId);
        relAngle = angle - pw.angle;
      }
      
      updatePose(currentFrame, selectedBoneId, { localAngle: relAngle });
    }
  }, [isDragging, selectedBoneId, mouseToNatural, bones, getBoneWorldTransform, updateBone, updatePose, currentFrame]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    dragTypeRef.current = null;
    dragStartPosRef.current = null;
    dragStartValueRef.current = null;
  }, []);

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    solveIK
  };
};
