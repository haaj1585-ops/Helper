import * as d3 from 'd3';
import { useEffect, useRef, useState } from 'react';

export default function UnitCircle() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [angle, setAngle] = useState(45); // Degrees

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 300;
    const height = 300;
    const margin = 20;
    const radius = Math.min(width, height) / 2 - margin;
    const centerX = width / 2;
    const centerY = height / 2;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${centerX}, ${centerY})`);

    // Draw axes
    g.append('line')
      .attr('x1', -radius - 10)
      .attr('y1', 0)
      .attr('x2', radius + 10)
      .attr('y2', 0)
      .attr('stroke', '#ccc')
      .attr('stroke-width', 1);

    g.append('line')
      .attr('x1', 0)
      .attr('y1', -radius - 10)
      .attr('x2', 0)
      .attr('y2', radius + 10)
      .attr('stroke', '#ccc')
      .attr('stroke-width', 1);

    // Draw circle
    g.append('circle')
      .attr('r', radius)
      .attr('fill', 'none')
      .attr('stroke', '#333')
      .attr('stroke-width', 2);

    // Calculate points
    const rad = (angle * Math.PI) / 180;
    const x = radius * Math.cos(rad);
    const y = -radius * Math.sin(rad); // SVG y is down

    // Draw triangle
    g.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', x)
      .attr('y2', y)
      .attr('stroke', '#6366f1')
      .attr('stroke-width', 2);

    g.append('line')
      .attr('x1', x)
      .attr('y1', 0)
      .attr('x2', x)
      .attr('y2', y)
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4');

    g.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', x)
      .attr('y2', 0)
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4');

    // Draw point
    g.append('circle')
      .attr('cx', x)
      .attr('cy', y)
      .attr('r', 4)
      .attr('fill', '#6366f1');

    // Labels
    g.append('text')
      .attr('x', x / 2)
      .attr('y', 15)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('fill', '#10b981')
      .text(`cos: ${(Math.cos(rad)).toFixed(2)}`);

    g.append('text')
      .attr('x', x + 5)
      .attr('y', y / 2)
      .attr('text-anchor', 'start')
      .attr('font-size', '10px')
      .attr('fill', '#ef4444')
      .text(`sin: ${(Math.sin(rad)).toFixed(2)}`);

  }, [angle]);

  return (
    <div className="flex flex-col items-center p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
      <h3 className="text-sm font-semibold text-slate-900 mb-4">Unit Circle Visualization</h3>
      <svg ref={svgRef} width="300" height="300" className="mb-4" />
      <div className="w-full max-w-xs">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Angle: {angle}°</span>
          <span>{(angle * Math.PI / 180).toFixed(2)} rad</span>
        </div>
        <input
          type="range"
          min="0"
          max="360"
          value={angle}
          onChange={(e) => setAngle(parseInt(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
      </div>
    </div>
  );
}
