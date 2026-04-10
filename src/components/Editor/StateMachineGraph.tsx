import React, { useRef, useEffect, useCallback, useState } from 'react';
import { SMNode, SMTransition } from '../../hooks/useSpriteEngine';

interface StateMachineGraphProps {
  nodes: SMNode[];
  transitions: SMTransition[];
  activeView: string;
  updateSmNode: (id: string, updates: Partial<SMNode>) => void;
  addSmTransition: (transition: SMTransition) => void;
}

const StateMachineGraph: React.FC<StateMachineGraphProps> = ({ 
  nodes, transitions, activeView, updateSmNode, addSmTransition 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [connectionStartNodeId, setConnectionStartNodeId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const draw = useCallback(() => {
    if (!canvasRef.current || activeView !== 'asm') return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Transitions
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 2;
    transitions.forEach(t => {
      const from = nodes.find(n => n.id === t.from_id);
      const to = nodes.find(n => n.id === t.to_id);
      if (from && to) {
        ctx.beginPath();
        ctx.moveTo(from.x + 60, from.y + 20);
        ctx.lineTo(to.x + 60, to.y + 20);
        ctx.stroke();

        // Arrow head
        const angle = Math.atan2(to.y - from.y, to.x - from.x);
        ctx.save();
        ctx.translate(to.x + 60 - Math.cos(angle) * 30, to.y + 20 - Math.sin(angle) * 30);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-10, -5);
        ctx.lineTo(-10, 5);
        ctx.closePath();
        ctx.fillStyle = '#3f3f46';
        ctx.fill();
        ctx.restore();
      }
    });

    // Draw active connection line
    if (connectionStartNodeId) {
      const from = nodes.find(n => n.id === connectionStartNodeId);
      if (from) {
        ctx.strokeStyle = '#7c3aed';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(from.x + 60, from.y + 20);
        ctx.lineTo(mousePos.x, mousePos.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Draw Nodes
    nodes.forEach(node => {
      const isSelected = connectionStartNodeId === node.id;
      
      // Shadow
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      
      // Node Body
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = isSelected ? '#7c3aed' : '#3f3f46';
      ctx.lineWidth = 2;
      roundRect(ctx, node.x, node.y, 120, 40, 8, true, true);
      
      // Tag Color Bar
      ctx.fillStyle = node.color;
      roundRect(ctx, node.x + 2, node.y + 2, 4, 36, 2, true, false);

      // Text
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#e4e4e7';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.fillText(node.name, node.x + 15, node.y + 24);
      
      ctx.fillStyle = '#71717a';
      ctx.font = '10px Inter, sans-serif';
      ctx.fillText(node.tag || 'no tag', node.x + 15, node.y + 36);
    });

  }, [nodes, transitions, activeView, connectionStartNodeId, mousePos]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const hitNode = nodes.find(n => x >= n.x && x <= n.x + 120 && y >= n.y && y <= n.y + 40);
    
    if (hitNode) {
      if (e.shiftKey) {
        setConnectionStartNodeId(hitNode.id);
      } else {
        setDraggedNodeId(hitNode.id);
      }
    } else {
      setConnectionStartNodeId(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });

    if (draggedNodeId) {
      updateSmNode(draggedNodeId, { x: x - 60, y: y - 20 });
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (connectionStartNodeId) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const hitNode = nodes.find(n => x >= n.x && x <= n.x + 120 && y >= n.y && y <= n.y + 40);
        
        if (hitNode && hitNode.id !== connectionStartNodeId) {
          addSmTransition({ from_id: connectionStartNodeId, to_id: hitNode.id, condition: 'auto' });
        }
      }
    }
    setDraggedNodeId(null);
    setConnectionStartNodeId(null);
  };

  return (
    <div className="asm-graph-container" style={{ width: '100%', height: '100%', background: '#09090b', position: 'relative' }}>
      <canvas 
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{ cursor: draggedNodeId ? 'grabbing' : 'crosshair' }}
      />
      <div style={{ position: 'absolute', bottom: 10, left: 10, color: '#71717a', fontSize: '10px', pointerEvents: 'none' }}>
        SHIFT + DRAG TO CONNECT • DRAG TO MOVE
      </div>
    </div>
  );
};

// Helper for rounded rects
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number, fill: boolean, stroke: boolean) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

export default StateMachineGraph;
