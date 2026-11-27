import { useEffect, useRef } from 'react';

/**
 * Advanced Quantum Laboratory Background
 * Features: Bloch sphere, quantum gates, circuit lines, particle physics
 */
export default function QuantumLabBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let animationFrameId: number;
    
    // Set canvas size
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);
    
    // ===== QUANTUM NODES WITH ENERGY =====
    class QuantumNode {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      energy: number;
      connections: QuantumNode[];
      type: 'qubit' | 'gate' | 'entangled';
      pulsePhase: number;
      
      constructor(type: 'qubit' | 'gate' | 'entangled' = 'qubit') {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vy = (Math.random() - 0.5) * 0.8;
        this.radius = type === 'gate' ? 8 : type === 'entangled' ? 12 : 5;
        this.energy = Math.random();
        this.connections = [];
        this.type = type;
        this.pulsePhase = Math.random() * Math.PI * 2;
      }
      
      update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Bounce off edges with dampening
        if (this.x < 0 || this.x > canvas.width) {
          this.vx *= -0.9;
          this.x = Math.max(0, Math.min(canvas.width, this.x));
        }
        if (this.y < 0 || this.y > canvas.height) {
          this.vy *= -0.9;
          this.y = Math.max(0, Math.min(canvas.height, this.y));
        }
        
        // Update energy
        this.energy = (this.energy + 0.01) % 1;
        this.pulsePhase += 0.03;
      }
      
      draw() {
        if (!ctx) return;
        
        const pulse = Math.sin(this.pulsePhase) * 0.5 + 0.5;
        const size = this.radius + pulse * 3;
        
        // Outer glow
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, size * 3);
        
        if (this.type === 'qubit') {
          gradient.addColorStop(0, `rgba(0, 212, 255, ${0.8 * pulse})`);
          gradient.addColorStop(1, 'transparent');
        } else if (this.type === 'gate') {
          gradient.addColorStop(0, `rgba(139, 92, 246, ${0.8 * pulse})`);
          gradient.addColorStop(1, 'transparent');
        } else {
          gradient.addColorStop(0, `rgba(236, 72, 153, ${0.9 * pulse})`);
          gradient.addColorStop(1, 'transparent');
        }
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size * 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Core
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.type === 'qubit' ? '#00d4ff' : this.type === 'gate' ? '#8b5cf6' : '#ec4899';
        
        ctx.fillStyle = this.type === 'qubit' ? 
          `rgba(0, 212, 255, ${0.9 + pulse * 0.1})` : 
          this.type === 'gate' ?
          `rgba(139, 92, 246, ${0.9 + pulse * 0.1})` :
          `rgba(236, 72, 153, ${0.9 + pulse * 0.1})`;
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
      }
    }
    
    // ===== QUANTUM CIRCUIT LINES =====
    class CircuitLine {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      progress: number;
      speed: number;
      color: string;
      
      constructor() {
        const isHorizontal = Math.random() > 0.5;
        
        if (isHorizontal) {
          this.x1 = 0;
          this.y1 = Math.random() * canvas.height;
          this.x2 = canvas.width;
          this.y2 = this.y1 + (Math.random() - 0.5) * 100;
        } else {
          this.x1 = Math.random() * canvas.width;
          this.y1 = 0;
          this.x2 = this.x1 + (Math.random() - 0.5) * 100;
          this.y2 = canvas.height;
        }
        
        this.progress = 0;
        this.speed = 0.001 + Math.random() * 0.003;
        
        const colors = [
          'rgba(0, 212, 255, 0.2)',
          'rgba(139, 92, 246, 0.2)',
          'rgba(99, 102, 241, 0.2)',
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }
      
      update() {
        this.progress += this.speed;
        if (this.progress > 1) this.progress = 0;
      }
      
      draw() {
        if (!ctx) return;
        
        // Draw line
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(this.x1, this.y1);
        ctx.lineTo(this.x2, this.y2);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Draw moving energy pulse
        const x = this.x1 + (this.x2 - this.x1) * this.progress;
        const y = this.y1 + (this.y2 - this.y1) * this.progress;
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 15);
        gradient.addColorStop(0, this.color.replace('0.2', '0.8'));
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    // ===== WAVE PATTERNS =====
    class QuantumWave {
      y: number;
      amplitude: number;
      frequency: number;
      phase: number;
      speed: number;
      color: string;
      
      constructor() {
        this.y = Math.random() * canvas.height;
        this.amplitude = 20 + Math.random() * 40;
        this.frequency = 0.01 + Math.random() * 0.02;
        this.phase = Math.random() * Math.PI * 2;
        this.speed = 0.02 + Math.random() * 0.03;
        
        const colors = [
          'rgba(0, 212, 255, 0.15)',
          'rgba(139, 92, 246, 0.15)',
          'rgba(99, 102, 241, 0.15)',
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }
      
      update() {
        this.phase += this.speed;
      }
      
      draw() {
        if (!ctx) return;
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        for (let x = 0; x < canvas.width; x += 5) {
          const y = this.y + Math.sin(x * this.frequency + this.phase) * this.amplitude;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        
        ctx.stroke();
      }
    }
    
    // ===== FLOATING EQUATIONS =====
    class FloatingEquation {
      x: number;
      y: number;
      vy: number;
      opacity: number;
      equation: string;
      
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + 50;
        this.vy = -0.3 - Math.random() * 0.5;
        this.opacity = 0.3 + Math.random() * 0.3;
        
        const equations = [
          'H|ψ⟩',
          'e^(iθ)',
          '|0⟩+|1⟩',
          'U(θ,φ)',
          '⟨ψ|φ⟩',
          'RX(π/2)',
          'CNOT',
        ];
        this.equation = equations[Math.floor(Math.random() * equations.length)];
      }
      
      update() {
        this.y += this.vy;
        if (this.y < -50) {
          this.y = canvas.height + 50;
          this.x = Math.random() * canvas.width;
        }
      }
      
      draw() {
        if (!ctx) return;
        
        ctx.font = '14px "JetBrains Mono", monospace';
        ctx.fillStyle = `rgba(100, 180, 255, ${this.opacity})`;
        ctx.fillText(this.equation, this.x, this.y);
      }
    }
    
    // Create entities
    const nodes: QuantumNode[] = [];
    const circuitLines: CircuitLine[] = [];
    const waves: QuantumWave[] = [];
    const equations: FloatingEquation[] = [];
    
    // Create quantum nodes
    for (let i = 0; i < 40; i++) {
      const type = i < 20 ? 'qubit' : i < 35 ? 'gate' : 'entangled';
      nodes.push(new QuantumNode(type));
    }
    
    // Create circuit lines
    for (let i = 0; i < 15; i++) {
      circuitLines.push(new CircuitLine());
    }
    
    // Create waves
    for (let i = 0; i < 5; i++) {
      waves.push(new QuantumWave());
    }
    
    // Create equations
    for (let i = 0; i < 12; i++) {
      equations.push(new FloatingEquation());
    }
    
    // Connect nearby nodes
    const connectNodes = () => {
      if (!ctx) return;
      
      nodes.forEach((node, i) => {
        nodes.slice(i + 1).forEach(other => {
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 200) {
            const alpha = (1 - distance / 200) * 0.4;
            
            // Create gradient connection
            const gradient = ctx.createLinearGradient(node.x, node.y, other.x, other.y);
            
            if (node.type === 'entangled' || other.type === 'entangled') {
              gradient.addColorStop(0, `rgba(236, 72, 153, ${alpha})`);
              gradient.addColorStop(0.5, `rgba(168, 85, 247, ${alpha})`);
              gradient.addColorStop(1, `rgba(139, 92, 246, ${alpha})`);
            } else {
              gradient.addColorStop(0, `rgba(0, 212, 255, ${alpha})`);
              gradient.addColorStop(1, `rgba(139, 92, 246, ${alpha})`);
            }
            
            ctx.strokeStyle = gradient;
            ctx.lineWidth = node.type === 'entangled' || other.type === 'entangled' ? 2.5 : 1.5;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
            
            // Add glow
            if (distance < 150) {
              ctx.shadowBlur = 8;
              ctx.shadowColor = node.type === 'entangled' ? '#ec4899' : '#00d4ff';
              ctx.stroke();
              ctx.shadowBlur = 0;
            }
          }
        });
      });
    };
    
    // Animation loop
    let lastTime = Date.now();
    
    const animate = () => {
      const now = Date.now();
      const deltaTime = now - lastTime;
      lastTime = now;
      
      if (!ctx) return;
      
      // Clear with fade effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw waves
      waves.forEach(wave => {
        wave.update();
        wave.draw();
      });
      
      // Draw circuit lines
      circuitLines.forEach(line => {
        line.update();
        line.draw();
      });
      
      // Connect nodes
      connectNodes();
      
      // Update and draw nodes
      nodes.forEach(node => {
        node.update();
        node.draw();
      });
      
      // Draw equations
      equations.forEach(eq => {
        eq.update();
        eq.draw();
      });
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      window.removeEventListener('resize', setCanvasSize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);
  
  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed top-0 left-0 w-full h-full pointer-events-none"
        style={{ zIndex: 0, opacity: 0.6 }}
      />
      {/* Vignette overlay */}
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.7) 100%)',
        }}
      />
    </>
  );
}
