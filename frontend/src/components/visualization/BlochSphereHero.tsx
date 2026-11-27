import { useEffect, useRef } from 'react';

/**
 * 3D Bloch Sphere Visualization
 * Rendered using Canvas 2D with pseudo-3D projection
 */
export default function BlochSphereHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const size = 250;
    canvas.width = size;
    canvas.height = size;
    
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size * 0.3;
    
    let rotation = 0;
    let stateTheta = Math.PI / 4; // Polar angle
    let statePhi = 0; // Azimuthal angle
    
    // 3D to 2D projection
    const project3D = (x: number, y: number, z: number) => {
      const scale = 300 / (300 + z);
      return {
        x: centerX + x * scale,
        y: centerY - y * scale,
      };
    };
    
    const drawSphere = () => {
      if (!ctx) return;
      
      ctx.clearRect(0, 0, size, size);
      
      // Draw sphere outline
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
      
      // Draw axes
      const axes = [
        { from: [0, 0, -radius], to: [0, 0, radius], color: 'rgba(0, 212, 255, 0.5)', label: 'Z' },
        { from: [-radius, 0, 0], to: [radius, 0, 0], color: 'rgba(139, 92, 246, 0.5)', label: 'X' },
        { from: [0, -radius, 0], to: [0, radius, 0], color: 'rgba(236, 72, 153, 0.5)', label: 'Y' },
      ];
      
      axes.forEach(axis => {
        const rotY = rotation;
        
        // Rotate points
        const from = rotateY(axis.from as [number, number, number], rotY);
        const to = rotateY(axis.to as [number, number, number], rotY);
        
        const p1 = project3D(from[0], from[1], from[2]);
        const p2 = project3D(to[0], to[1], to[2]);
        
        // Draw axis line
        ctx.strokeStyle = axis.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        
        // Draw label
        ctx.font = 'bold 16px sans-serif';
        ctx.fillStyle = axis.color;
        ctx.fillText(axis.label, p2.x + 15, p2.y);
      });
      
      // Draw latitude circles
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        
        for (let lng = 0; lng <= 360; lng += 10) {
          const theta = (lat * Math.PI) / 180;
          const phi = (lng * Math.PI) / 180;
          
          const x = radius * Math.sin(theta + Math.PI / 2) * Math.cos(phi);
          const y = radius * Math.cos(theta + Math.PI / 2);
          const z = radius * Math.sin(theta + Math.PI / 2) * Math.sin(phi);
          
          const rotated = rotateY([x, y, z], rotation);
          const point = project3D(rotated[0], rotated[1], rotated[2]);
          
          if (lng === 0) {
            ctx.moveTo(point.x, point.y);
          } else {
            ctx.lineTo(point.x, point.y);
          }
        }
        ctx.stroke();
      }
      
      // Draw state vector
      const stateX = radius * Math.sin(stateTheta) * Math.cos(statePhi);
      const stateY = radius * Math.cos(stateTheta);
      const stateZ = radius * Math.sin(stateTheta) * Math.sin(statePhi);
      
      const rotated = rotateY([stateX, stateY, stateZ], rotation);
      const statePoint = project3D(rotated[0], rotated[1], rotated[2]);
      
      // Draw vector line
      const gradient = ctx.createLinearGradient(centerX, centerY, statePoint.x, statePoint.y);
      gradient.addColorStop(0, 'rgba(0, 212, 255, 0.8)');
      gradient.addColorStop(1, 'rgba(236, 72, 153, 1)');
      
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(statePoint.x, statePoint.y);
      ctx.stroke();
      
      // Draw state point
      const pointGradient = ctx.createRadialGradient(
        statePoint.x, statePoint.y, 0,
        statePoint.x, statePoint.y, 15
      );
      pointGradient.addColorStop(0, 'rgba(236, 72, 153, 1)');
      pointGradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = pointGradient;
      ctx.beginPath();
      ctx.arc(statePoint.x, statePoint.y, 15, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#ec4899';
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(statePoint.x, statePoint.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Draw |0⟩ and |1⟩ labels
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = 'rgba(0, 212, 255, 0.8)';
      ctx.fillText('|0⟩', centerX - 10, centerY - radius - 15);
      ctx.fillText('|1⟩', centerX - 10, centerY + radius + 25);
    };
    
    // Rotate around Y axis
    const rotateY = (point: [number, number, number], angle: number): [number, number, number] => {
      const [x, y, z] = point;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return [
        x * cos + z * sin,
        y,
        -x * sin + z * cos,
      ];
    };
    
    // Animation loop
    let animationId: number;
    const animate = () => {
      rotation += 0.005;
      statePhi += 0.01;
      
      drawSphere();
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);
  
  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className="animate-float"
        style={{
          filter: 'drop-shadow(0 0 30px rgba(0, 212, 255, 0.5))',
        }}
      />
    </div>
  );
}
