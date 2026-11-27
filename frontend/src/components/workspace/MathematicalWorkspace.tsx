import { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathematicalWorkspaceProps {
  latex: string;
  displayMode?: boolean;
}

export default function MathematicalWorkspace({ latex, displayMode = true }: MathematicalWorkspaceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (containerRef.current && latex) {
      try {
        katex.render(latex, containerRef.current, {
          displayMode,
          throwOnError: false,
          trust: true,
        });
      } catch (error) {
        console.error('KaTeX rendering error:', error);
        if (containerRef.current) {
          containerRef.current.textContent = latex;
        }
      }
    }
  }, [latex, displayMode]);
  
  return (
    <div 
      ref={containerRef}
      className="mathematical-expression p-4 bg-white/5 rounded-lg overflow-x-auto"
    />
  );
}
