import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  const nodeCacheRef = useRef(new Map());
  const onSelectNodeRef = useRef(onSelectNode);
  useEffect(() => {
    onSelectNodeRef.current = onSelectNode;
  }, [onSelectNode]);

  const [searchTerm, setSearchTerm] = useState('');
  const [searchMiss, setSearchMiss] = useState(false);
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
      .filter((n) => visibleDomains[n.domain] ?? true)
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

  const isNodeHighlighted = useCallback(
    (nodeId) => {
      if (highlightSet.size > 0) return highlightSet.has(nodeId);
      if (!activeFocusId) return true;
      if (nodeId === activeFocusId) return true;
      return adjacency.get(activeFocusId)?.has(nodeId) || false;
    },
    [highlightSet, activeFocusId, adjacency]
  );

  const isLinkHighlighted = useCallback(
    (link) => {
      const s = typeof link.source === 'object' ? link.source.id : link.source;
      const t = typeof link.target === 'object' ? link.target.id : link.target;
      if (highlightSet.size > 0) return highlightSet.has(s) && highlightSet.has(t);
      if (!activeFocusId) return true;
      return s === activeFocusId || t === activeFocusId;
    },
    [highlightSet, activeFocusId]
  );

  // Mount ForceGraph3D once
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const nodeCache = nodeCacheRef.current;

    const fg = ForceGraph3D({ controlType: 'orbit' })(el)
      .backgroundColor('#090b11')
      .showNavInfo(false)
      .nodeRelSize(5)
      .linkOpacity(0.55)
      .linkDirectionalArrowLength(3.2)
      .linkDirectionalArrowRelPos(1)
      .nodeThreeObject((node) => {
        const cached = nodeCacheRef.current.get(node.id);
        if (cached) return cached.group;

        const group = new THREE.Group();
        const baseColor = DOMAIN_COLORS[node.domain] || '#a78bfa';
        const radius = Math.max(3.6, Math.min(8.5, 3.2 + (node.degree || 1) * 0.7));

        const sphereGeo = new THREE.SphereGeometry(radius, 20, 20);
        const sphereMat = new THREE.MeshPhongMaterial({
          color: baseColor,
          emissive: baseColor,
          emissiveIntensity: 0.25,
          transparent: true,
          opacity: 0.96,
          shininess: 80,
        });
        const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
        group.add(sphereMesh);

        // 3D translucent outer glow shell visible from all camera angles
        const haloGeo = new THREE.SphereGeometry(radius + 1.9, 18, 18);
        const haloMat = new THREE.MeshBasicMaterial({
          color: baseColor,
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
        });
        const haloMesh = new THREE.Mesh(haloGeo, haloMat);
        haloMesh.visible = false;
        group.add(haloMesh);

        const sprite = new SpriteText(node.label);
        sprite.color = '#e2e8f0';
        sprite.textHeight = 4.6;
        sprite.position.set(0, -(radius + 5.2), 0);
        sprite.borderRadius = 2;
        group.add(sprite);

        nodeCacheRef.current.set(node.id, {
          group,
          sphereGeo,
          sphereMat,
          haloGeo,
          haloMat,
          haloMesh,
          sprite,
          baseColor,
        });
        return group;
      })
      .onNodeHover((node) => {
        if (containerRef.current) {
          containerRef.current.style.cursor = node ? 'pointer' : 'grab';
        }
        setHoverNode(node || null);
      })
      .onNodeClick((node) => {
        if (!node) return;
        onSelectNodeRef.current?.(node);
        const distance = 95;
        const distRatio = 1 + distance / Math.hypot(node.x || 1, node.y || 1, node.z || 1);
        fg.cameraPosition(
          { x: (node.x || 0) * distRatio, y: (node.y || 0) * distRatio, z: (node.z || 0) * distRatio },
          node,
          800
        );
      })
      .onBackgroundClick(() => {
        onSelectNodeRef.current?.(null);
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
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    fg.d3Force('charge').strength(-180);
    fg.d3Force('link').distance((link) => (link.kind === 'bridge' ? 75 : 52));
    fg.cameraPosition({ x: 0, y: 65, z: 275 }, { x: 0, y: 0, z: 0 }, 0);

    fgRef.current = fg;

    const handleResize = () => {
      if (containerRef.current && fgRef.current) {
        const w = containerRef.current.clientWidth;
        const h = containerRef.current.clientHeight;
        if (w > 0 && h > 0) {
          fgRef.current.width(w);
          fgRef.current.height(h);
        }
      }
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(el);
    window.addEventListener('resize', handleResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      starGeo.dispose();
      starMat.dispose();
      for (const entry of nodeCache.values()) {
        entry.sphereGeo.dispose();
        entry.sphereMat.dispose();
        entry.haloGeo.dispose();
        entry.haloMat.dispose();
      }
      nodeCache.clear();
      fg._destructor && fg._destructor();
      fgRef.current = null;
    };
  }, []);

  // Update graph data when domain filters or underlying schema change
  useEffect(() => {
    if (!fgRef.current) return;
    fgRef.current.graphData(filteredData);
  }, [filteredData]);

  // Mutate cached Three.js node materials & links in-place (no geometry/texture rebuild on hover)
  useEffect(() => {
    const fg = fgRef.current;
    if (!fg) return;

    for (const [nodeId, entry] of nodeCacheRef.current.entries()) {
      const lit = isNodeHighlighted(nodeId);
      const isPrimary =
        nodeId === selectedNode?.id || nodeId === hoverNode?.id || highlightSet.has(nodeId);

      entry.sphereMat.color.set(lit ? entry.baseColor : '#1e293b');
      entry.sphereMat.emissive.set(isPrimary ? entry.baseColor : lit ? entry.baseColor : '#0f172a');
      entry.sphereMat.emissiveIntensity = isPrimary ? 0.72 : lit ? 0.25 : 0.05;
      entry.sphereMat.opacity = lit ? 0.96 : 0.24;

      entry.haloMesh.visible = isPrimary;
      if (isPrimary) {
        entry.haloMat.color.set(highlightSet.has(nodeId) ? '#fbbf24' : entry.baseColor);
      }

      const spriteVisible = showLabels || isPrimary;
      entry.sprite.visible = spriteVisible;
      if (spriteVisible) {
        const nextColor = isPrimary ? '#ffffff' : lit ? '#e2e8f0' : 'rgba(148,163,184,0.22)';
        const nextHeight = isPrimary ? 5.8 : 4.6;
        const nextBg = isPrimary ? 'rgba(15, 23, 42, 0.82)' : false;
        const nextPad = isPrimary ? 1.8 : 0;
        if (entry.sprite.color !== nextColor) entry.sprite.color = nextColor;
        if (entry.sprite.textHeight !== nextHeight) entry.sprite.textHeight = nextHeight;
        if (entry.sprite.backgroundColor !== nextBg) entry.sprite.backgroundColor = nextBg;
        if (entry.sprite.padding !== nextPad) entry.sprite.padding = nextPad;
      }
    }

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
  }, [
    activeFocusId,
    selectedNode?.id,
    hoverNode?.id,
    showLabels,
    highlightSet,
    filteredData,
    isNodeHighlighted,
    isLinkHighlighted,
  ]);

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
      setSearchMiss(false);
      onSelectNode(match);
      const distance = 90;
      const distRatio = 1 + distance / Math.hypot(match.x || 1, match.y || 1, match.z || 1);
      fgRef.current.cameraPosition(
        { x: (match.x || 0) * distRatio, y: (match.y || 0) * distRatio, z: (match.z || 0) * distRatio },
        match,
        750
      );
    } else {
      setSearchMiss(true);
    }
  };

  const resetCamera = () => {
    if (!fgRef.current) return;
    setAutoOrbit(false);
    fgRef.current.cameraPosition({ x: 0, y: 65, z: 275 }, { x: 0, y: 0, z: 0 }, 750);
  };

  const toggleDomain = (key) => {
    setVisibleDomains((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="graph-stage">
      <div className="graph-hud-top">
        <div className="hud-group">
          <form
            className="hud-search"
            style={searchMiss ? { borderColor: 'rgba(239, 68, 68, 0.7)' } : undefined}
            onSubmit={handleSearchSubmit}
          >
            <Search size={14} color={searchMiss ? '#f87171' : '#94a3b8'} />
            <input
              type="text"
              placeholder="Jump to table (e.g. student, recipes, orders)..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (searchMiss) setSearchMiss(false);
              }}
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
