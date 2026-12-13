import React, { useEffect, useMemo, useRef, useState } from 'react';
import ForceGraph3D from '3d-force-graph';
import * as THREE from 'three';
import SpriteText from 'three-spritetext';
import { Compass, Eye, EyeOff, RotateCcw, Search, Sparkles, X } from 'lucide-react';

const DOMAIN_COLORS = {
  academic: '#818cf8',
  cafeteria: '#34d399',
  databricks: '#38bdf8',
  bridge: '#f472b6',
};

const DOMAIN_LABELS = {
  academic: 'UniDB Academic',
  cafeteria: 'WorldPlate Cafeteria',
  databricks: 'Databricks Lakehouse',
  bridge: 'Cross-Domain Bridges',
};

export default function ObsidianGraph3D({
  graphData,
  selectedNode,
  onSelectNode,
  highlightedTables = [],
  onClearHighlight,
}) {
  const containerRef = useRef(null);
  const fgRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [showLabels, setShowLabels] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [visibleDomains, setVisibleDomains] = useState({
    academic: true,
    cafeteria: true,
    databricks: true,
    bridge: true,
  });
  const [hoverNode, setHoverNode] = useState(null);

  const highlightSet = useMemo(() => new Set(highlightedTables), [highlightedTables]);

  const filteredData = useMemo(() => {
    if (!graphData) return { nodes: [], links: [] };
    const nodes = graphData.nodes
      .filter((n) => visibleDomains[n.domain])
      .map((n) => ({ ...n }));
    const nodeIds = new Set(nodes.map((n) => n.id));
    const links = graphData.links
      .filter((l) => {
        const s = typeof l.source === 'object' ? l.source.id : l.source;
        const t = typeof l.target === 'object' ? l.target.id : l.target;
        return nodeIds.has(s) && nodeIds.has(t);
      })
      .map((l) => ({
        ...l,
        source: typeof l.source === 'object' ? l.source.id : l.source,
        target: typeof l.target === 'object' ? l.target.id : l.target,
      }));
    return { nodes, links };
  }, [graphData, visibleDomains]);

  // Precompute 1-hop adjacency for Obsidian-style focus highlighting
  const adjacency = useMemo(() => {
    const map = new Map();
    for (const l of filteredData.links) {
      const s = typeof l.source === 'object' ? l.source.id : l.source;
      const t = typeof l.target === 'object' ? l.target.id : l.target;
      if (!map.has(s)) map.set(s, new Set());
      if (!map.has(t)) map.set(t, new Set());
      map.get(s).add(t);
      map.get(t).add(s);
    }
    return map;
  }, [filteredData]);

  const activeFocusId = hoverNode?.id || selectedNode?.id || null;

  const isNodeHighlighted = (nodeId) => {
    if (highlightSet.size > 0) return highlightSet.has(nodeId);
    if (!activeFocusId) return true;
    if (nodeId === activeFocusId) return true;
    return adjacency.get(activeFocusId)?.has(nodeId) || false;
  };

  const isLinkHighlighted = (link) => {
    const s = typeof link.source === 'object' ? link.source.id : link.source;
    const t = typeof link.target === 'object' ? link.target.id : link.target;
    if (highlightSet.size > 0) return highlightSet.has(s) && highlightSet.has(t);
    if (!activeFocusId) return true;
    return s === activeFocusId || t === activeFocusId;
  };

  // Mount ForceGraph3D once
  useEffect(() => {
    if (!containerRef.current) return;

    const fg = ForceGraph3D({ controlType: 'orbit' })(containerRef.current)
      .backgroundColor('#090b11')
      .showNavInfo(false)
      .nodeRelSize(5)
      .linkOpacity(0.55)
      .linkDirectionalArrowLength(3.2)
      .linkDirectionalArrowRelPos(1)
      .onNodeHover((node) => {
        if (containerRef.current) {
          containerRef.current.style.cursor = node ? 'pointer' : 'grab';
        }
        setHoverNode(node || null);
      })
      .onNodeClick((node) => {
        if (!node) return;
        onSelectNode(node);
        const distance = 95;
        const distRatio = 1 + distance / Math.hypot(node.x || 1, node.y || 1, node.z || 1);
        fg.cameraPosition(
          { x: (node.x || 0) * distRatio, y: (node.y || 0) * distRatio, z: (node.z || 0) * distRatio },
          node,
          800
        );
      });

    // Subtle Obsidian ambient lighting + starfield
    const scene = fg.scene();
    const starGeo = new THREE.BufferGeometry();
    const starVertices = [];
    for (let i = 0; i < 650; i++) {
      starVertices.push(
        (Math.random() - 0.5) * 1400,
        (Math.random() - 0.5) * 1400,
        (Math.random() - 0.5) * 1400
      );
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x475569, size: 1.4, transparent: true, opacity: 0.45 });
    scene.add(new THREE.Points(starGeo, starMat));

    fg.d3Force('charge').strength(-145);
    fg.d3Force('link').distance((link) => (link.kind === 'bridge' ? 70 : 48));

    fgRef.current = fg;

    const handleResize = () => {
      if (containerRef.current && fgRef.current) {
        fgRef.current.width(containerRef.current.clientWidth);
        fgRef.current.height(containerRef.current.clientHeight);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      fg._destructor && fg._destructor();
      fgRef.current = null;
    };
  }, []);

  // Update graph data when domain filters change
  useEffect(() => {
    if (!fgRef.current) return;
    fgRef.current.graphData(filteredData);
  }, [filteredData]);

  // Update Obsidian visual styling on hover / selection / query trace / labels
  useEffect(() => {
    const fg = fgRef.current;
    if (!fg) return;

    fg.nodeThreeObject((node) => {
      const group = new THREE.Group();
      const baseColor = DOMAIN_COLORS[node.domain] || '#a78bfa';
      const lit = isNodeHighlighted(node.id);
      const isPrimary =
        node.id === selectedNode?.id || node.id === hoverNode?.id || highlightSet.has(node.id);
      const radius = Math.max(3.6, Math.min(8.5, 3.2 + (node.degree || 1) * 0.7));

      const sphereGeo = new THREE.SphereGeometry(radius, 20, 20);
      const sphereMat = new THREE.MeshPhongMaterial({
        color: lit ? baseColor : '#1e293b',
        emissive: isPrimary ? baseColor : lit ? baseColor : '#0f172a',
        emissiveIntensity: isPrimary ? 0.72 : lit ? 0.25 : 0.05,
        transparent: true,
        opacity: lit ? 0.96 : 0.24,
        shininess: 80,
      });
      group.add(new THREE.Mesh(sphereGeo, sphereMat));

      if (isPrimary) {
        const ringGeo = new THREE.RingGeometry(radius + 1.4, radius + 2.3, 32);
        const ringMat = new THREE.MeshBasicMaterial({
          color: highlightSet.has(node.id) ? '#fbbf24' : baseColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        group.add(ring);
      }

      if (showLabels || isPrimary) {
        const sprite = new SpriteText(node.label);
        sprite.color = isPrimary ? '#ffffff' : lit ? '#cbd5e1' : 'rgba(148,163,184,0.22)';
        sprite.textHeight = isPrimary ? 4.4 : 3.2;
        sprite.position.set(0, -(radius + 4.4), 0);
        sprite.backgroundColor = isPrimary ? 'rgba(15, 23, 42, 0.78)' : false;
        sprite.padding = isPrimary ? 1.5 : 0;
        sprite.borderRadius = 2;
        group.add(sprite);
      }

      return group;
    });

    fg.linkColor((link) => {
      if (!isLinkHighlighted(link)) return 'rgba(71, 85, 105, 0.14)';
      if (highlightSet.size > 0) return '#fbbf24';
      if (link.kind === 'bridge') return '#f472b6';
      if (link.kind === 'analytics') return '#38bdf8';
      return 'rgba(167, 139, 250, 0.65)';
    });

    fg.linkWidth((link) => {
      if (!isLinkHighlighted(link)) return 0.4;
      if (highlightSet.size > 0 || link.kind === 'bridge') return 1.9;
      return activeFocusId ? 1.5 : 0.9;
    });

    fg.linkDirectionalParticles((link) => {
      if (highlightSet.size > 0 && isLinkHighlighted(link)) return 4;
      if (activeFocusId && isLinkHighlighted(link)) return 3;
      if (link.kind === 'bridge') return 2;
      return 0;
    });

    fg.linkDirectionalParticleWidth(2.1);
    fg.linkDirectionalParticleSpeed(0.006);
    fg.linkLabel((link) => {
      const s = typeof link.source === 'object' ? link.source.id : link.source;
      const t = typeof link.target === 'object' ? link.target.id : link.target;
      return `${s}.${link.fromCol} → ${t}.${link.toCol} (${link.kind})`;
    });
  }, [activeFocusId, showLabels, highlightSet, filteredData]);

  // Auto-orbit animation
  useEffect(() => {
    if (!autoOrbit || !fgRef.current) return;
    let angle = 0;
    const distance = 260;
    const timer = setInterval(() => {
      if (!fgRef.current) return;
      angle += 0.008;
      fgRef.current.cameraPosition({
        x: distance * Math.sin(angle),
        y: 65,
        z: distance * Math.cos(angle),
      });
    }, 30);
    return () => clearInterval(timer);
  }, [autoOrbit]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim().toLowerCase();
    if (!q || !fgRef.current) return;
    const nodes = fgRef.current.graphData().nodes;
    const match = nodes.find((n) => n.id.toLowerCase().includes(q));
    if (match) {
      onSelectNode(match);
      const distance = 90;
      const distRatio = 1 + distance / Math.hypot(match.x || 1, match.y || 1, match.z || 1);
      fgRef.current.cameraPosition(
        { x: (match.x || 0) * distRatio, y: (match.y || 0) * distRatio, z: (match.z || 0) * distRatio },
        match,
        750
      );
    }
  };

  const resetCamera = () => {
    if (!fgRef.current) return;
    setAutoOrbit(false);
    fgRef.current.cameraPosition({ x: 0, y: 80, z: 265 }, { x: 0, y: 0, z: 0 }, 750);
  };

  const toggleDomain = (key) => {
    setVisibleDomains((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="graph-stage">
      <div className="graph-hud-top">
        <div className="hud-group">
          <form className="hud-search" onSubmit={handleSearchSubmit}>
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Jump to table (e.g. student, recipes, orders)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </form>

          {highlightedTables.length > 0 && (
            <button className="hud-btn active" onClick={onClearHighlight} title="Clear SQL query trace">
              <Sparkles size={13} color="#fbbf24" />
              SQL Trace: {highlightedTables.length} tables
              <X size={13} />
            </button>
          )}
        </div>

        <div className="hud-group">
          <button
            className={`hud-btn ${showLabels ? 'active' : ''}`}
            onClick={() => setShowLabels((v) => !v)}
          >
            {showLabels ? <Eye size={13} /> : <EyeOff size={13} />}
            Labels
          </button>
          <button
            className={`hud-btn ${autoOrbit ? 'active' : ''}`}
            onClick={() => setAutoOrbit((v) => !v)}
          >
            <Compass size={13} />
            Orbit
          </button>
          <button className="hud-btn" onClick={resetCamera}>
            <RotateCcw size={13} />
            Reset View
          </button>
        </div>
      </div>

      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      <div className="graph-legend">
        {Object.entries(DOMAIN_LABELS).map(([key, label]) => (
          <div
            key={key}
            className={`legend-item ${visibleDomains[key] ? '' : 'dimmed'}`}
            onClick={() => toggleDomain(key)}
            title="Click to toggle cluster visibility"
          >
            <span className="domain-dot" style={{ background: DOMAIN_COLORS[key], marginRight: 0 }} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
