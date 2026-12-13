import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Database,
  FolderGit2,
  GitBranch,
  GraduationCap,
  KeyRound,
  LayoutGrid,
  Network,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import ObsidianGraph3D from './components/ObsidianGraph3D.jsx';
import SqlLab from './components/SqlLab.jsx';
import CampusExplorer from './components/CampusExplorer.jsx';
import DatabricksLab from './components/DatabricksLab.jsx';

const DOMAIN_COLORS = {
  academic: '#6366f1',
  cafeteria: '#10b981',
  databricks: '#0ea5e9',
  bridge: '#ec4899',
};

const DOMAIN_PREFIX = {
  academic: 'U',
  cafeteria: 'C',
  databricks: 'D',
  bridge: 'B',
};

const TAB_TITLES = {
  graph: '3D GRAPH ARCHIVE',
  catalog: 'SCHEMA CATALOG',
  sql: 'CROSS-DOMAIN SQL LAB',
  explorer: 'STUDENT 360° LEDGER',
  databricks: 'DATABRICKS & NLP',
  archive: 'MIGRATED ARCHIVES',
};

function getInventoryCode(node, index) {
  const prefix = DOMAIN_PREFIX[node.domain] || 'T';
  return `${prefix}${String(index + 1).padStart(4, '0')}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('graph');
  const [catalogMode, setCatalogMode] = useState('raster');
  const [catalogDomain, setCatalogDomain] = useState('all');
  const [overview, setOverview] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [tablePreview, setTablePreview] = useState(null);
  const [highlightedTables, setHighlightedTables] = useState([]);
  const [pendingSql, setPendingSql] = useState('');
  const headingRef = useRef(null);

  const refreshGraphAndOverview = useCallback(() => {
    fetch('/api/overview')
      .then((r) => r.json())
      .then(setOverview)
      .catch(() => {});
    fetch('/api/graph')
      .then((r) => r.json())
      .then(setGraphData)
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshGraphAndOverview();
  }, [refreshGraphAndOverview]);

  const handleSelectNode = useCallback((node) => {
    setSelectedNode(node);
    if (!node?.id) {
      setTablePreview(null);
    }
  }, []);

  useEffect(() => {
    if (!selectedNode?.id) {
      return;
    }
    let cancelled = false;
    fetch(`/api/tables/${selectedNode.id}?limit=15`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setTablePreview(data);
      })
      .catch(() => {
        if (!cancelled) setTablePreview(null);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedNode]);

  const runViewTransition = (updateFn) => {
    if (!document.startViewTransition) {
      updateFn();
      headingRef.current?.focus();
      return;
    }
    const transition = document.startViewTransition(updateFn);
    transition.finished.finally(() => {
      headingRef.current?.focus();
    });
  };

  const switchTab = (tab) => {
    runViewTransition(() => {
      setPendingSql('');
      setActiveTab(tab);
    });
  };

  const handleHighlightFromSql = (tables) => {
    runViewTransition(() => {
      setHighlightedTables(tables);
      setPendingSql('');
      setActiveTab('graph');
    });
  };

  const handleQueryTableInSqlLab = (tableId) => {
    if (!tableId) return;
    runViewTransition(() => {
      setPendingSql(`SELECT * FROM ${tableId} LIMIT 50;`);
      setActiveTab('sql');
    });
  };

  const handleInspectFromCatalog = (node) => {
    runViewTransition(() => {
      setSelectedNode(node);
      setActiveTab('graph');
    });
  };

  const indexedNodes = useMemo(() => {
    const nodes = graphData?.nodes || [];
    const counters = {};
    return nodes.map((node) => {
      const idx = counters[node.domain] || 0;
      counters[node.domain] = idx + 1;
      return { ...node, invCode: getInventoryCode(node, idx) };
    });
  }, [graphData]);

  const filteredCatalogNodes = useMemo(() => {
    if (catalogDomain === 'all') return indexedNodes;
    return indexedNodes.filter((n) => n.domain === catalogDomain);
  }, [indexedNodes, catalogDomain]);

  return (
    <div className="app-shell">
      <aside className="rail" aria-label="Primary archive navigation">
        <div className="rail-brand" title="Campus-Database-Universe">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="2" />
            <circle cx="10" cy="10" r="2" fill="currentColor" />
          </svg>
        </div>

        <nav className="rail-nav">
          <button
            className={`rail-btn ${activeTab === 'graph' ? 'active' : ''}`}
            onClick={() => switchTab('graph')}
            title="3D Graph Archive"
            aria-label="3D Graph Archive"
            aria-current={activeTab === 'graph' ? 'page' : undefined}
          >
            <Network size={18} strokeWidth={1.6} />
          </button>
          <button
            className={`rail-btn ${activeTab === 'catalog' ? 'active' : ''}`}
            onClick={() => switchTab('catalog')}
            title="Schema Catalog (Raster / List)"
            aria-label="Schema Catalog"
            aria-current={activeTab === 'catalog' ? 'page' : undefined}
          >
            <LayoutGrid size={18} strokeWidth={1.6} />
          </button>
          <button
            className={`rail-btn ${activeTab === 'sql' ? 'active' : ''}`}
            onClick={() => switchTab('sql')}
            title="Cross-Domain SQL Lab"
            aria-label="Cross-Domain SQL Lab"
            aria-current={activeTab === 'sql' ? 'page' : undefined}
          >
            <Terminal size={18} strokeWidth={1.6} />
          </button>
          <button
            className={`rail-btn ${activeTab === 'explorer' ? 'active' : ''}`}
            onClick={() => switchTab('explorer')}
            title="Student 360° Ledger"
            aria-label="Student 360° Ledger"
            aria-current={activeTab === 'explorer' ? 'page' : undefined}
          >
            <GraduationCap size={18} strokeWidth={1.6} />
          </button>
          <button
            className={`rail-btn ${activeTab === 'databricks' ? 'active' : ''}`}
            onClick={() => switchTab('databricks')}
            title="Databricks & Sejong NLP"
            aria-label="Databricks & Sejong NLP"
            aria-current={activeTab === 'databricks' ? 'page' : undefined}
          >
            <Sparkles size={18} strokeWidth={1.6} />
          </button>
          <button
            className={`rail-btn ${activeTab === 'archive' ? 'active' : ''}`}
            onClick={() => switchTab('archive')}
            title="Migrated Archives"
            aria-label="Migrated Archives"
            aria-current={activeTab === 'archive' ? 'page' : undefined}
          >
            <FolderGit2 size={18} strokeWidth={1.6} />
          </button>
        </nav>
      </aside>

      <header className="topbar">
        <h1 ref={headingRef} tabIndex={-1} className="ui-title">
          {TAB_TITLES[activeTab] || 'CAMPUS DATABASE UNIVERSE'}
        </h1>
        <div className="topbar-stats">
          <span className="stat-chip">
            <Database size={12} />
            Tables: <strong>{overview?.totalTables ?? '—'}</strong>
          </span>
          <span className="stat-chip">
            <GitBranch size={12} />
            Links: <strong>{overview?.totalRelationships ?? '—'}</strong>
          </span>
          <span className="stat-chip">
            Rows: <strong>{overview ? overview.totalRows.toLocaleString() : '—'}</strong>
          </span>
        </div>
      </header>

      <main className="workspace">
        {activeTab === 'graph' && (
          <>
            <ObsidianGraph3D
              graphData={graphData}
              selectedNode={selectedNode}
              onSelectNode={handleSelectNode}
              highlightedTables={highlightedTables}
              onClearHighlight={() => setHighlightedTables([])}
            />

            {selectedNode && (
              <aside className="inspector-drawer" aria-label="Selected table archival ledger">
                <div className="inspector-header">
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      {selectedNode.id}
                    </div>
                    <p style={{ fontSize: 11, opacity: 0.8, marginTop: 4, lineHeight: 1.45 }}>
                      {selectedNode.description}
                    </p>
                  </div>
                  <button
                    className="inspector-close"
                    onClick={() => handleSelectNode(null)}
                    title="Close inspector"
                    aria-label="Close inspector"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="inspector-body">
                  <div className="ledger-grid">
                    <div className="ledger-cell">
                      <div className="ledger-label">Domain</div>
                      <div className="ledger-value" style={{ textTransform: 'uppercase' }}>
                        {selectedNode.domain}
                      </div>
                    </div>
                    <div className="ledger-cell">
                      <div className="ledger-label">Rows</div>
                      <div className="ledger-value">{selectedNode.rowCount?.toLocaleString()}</div>
                    </div>
                    <div className="ledger-cell">
                      <div className="ledger-label">Columns</div>
                      <div className="ledger-value">{selectedNode.columnCount}</div>
                    </div>
                    <div className="ledger-cell">
                      <div className="ledger-label">Relationships</div>
                      <div className="ledger-value">{selectedNode.degree}</div>
                    </div>
                  </div>

                  <button
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => handleQueryTableInSqlLab(selectedNode.id)}
                    title={`Open ${selectedNode.id} in Cross-Domain SQL Lab`}
                  >
                    <Terminal size={13} />
                    Query in SQL Lab
                  </button>

                  <div style={{ border: '1px solid var(--border-hairline)' }}>
                    <div
                      style={{
                        padding: '6px 10px',
                        borderBottom: '1px solid var(--border-strong)',
                        fontSize: 10,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: 'var(--text-muted)',
                      }}
                    >
                      Schema Columns
                    </div>
                    {selectedNode.columns?.map((col) => (
                      <div key={col.name} className="schema-col-row">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: col.pk ? 600 : 400 }}>
                          {col.pk && <KeyRound size={11} color="#d97706" />}
                          {col.name}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{col.type}</span>
                      </div>
                    ))}
                  </div>

                  {tablePreview && (
                    <div>
                      <div
                        style={{
                          fontSize: 10,
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                          color: 'var(--text-muted)',
                          marginBottom: 6,
                        }}
                      >
                        Live Sample Rows ({tablePreview.rows.length} of {tablePreview.totalRows.toLocaleString()})
                      </div>
                      <div className="table-wrap" tabIndex={0} role="region" aria-label="Sample rows" style={{ maxBlockSize: 240 }}>
                        <table className="data-table">
                          <thead>
                            <tr>
                              {tablePreview.columns.map((c) => (
                                <th key={c.name} scope="col">{c.name}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tablePreview.rows.map((r, i) => (
                              <tr key={i}>
                                {r.map((val, j) => (
                                  <td key={j}>{val === null ? 'NULL' : String(val)}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </>
        )}

        {activeTab === 'catalog' && (
          <div className="scroll-view">
            <section className="card">
              <div className="tab-bar" role="tablist" aria-label="Catalog view mode">
                <button
                  className={`tab-btn ${catalogMode === 'raster' ? 'active' : ''}`}
                  role="tab"
                  aria-selected={catalogMode === 'raster'}
                  onClick={() => setCatalogMode('raster')}
                >
                  Raster
                </button>
                <button
                  className={`tab-btn ${catalogMode === 'list' ? 'active' : ''}`}
                  role="tab"
                  aria-selected={catalogMode === 'list'}
                  onClick={() => setCatalogMode('list')}
                >
                  List
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', marginInlineStart: 'auto', flexWrap: 'wrap' }}>
                  {['all', 'academic', 'cafeteria', 'databricks', 'bridge'].map((dom) => (
                    <button
                      key={dom}
                      className={`hud-btn ${catalogDomain === dom ? 'active' : ''}`}
                      onClick={() => setCatalogDomain(dom)}
                    >
                      {dom === 'all' ? `All (${indexedNodes.length})` : dom}
                    </button>
                  ))}
                </div>
              </div>

              <div className="card-body" style={{ background: 'var(--bg-canvas)' }}>
                {catalogMode === 'raster' ? (
                  <div className="raster-grid">
                    {filteredCatalogNodes.map((node) => (
                      <button
                        key={node.id}
                        className="raster-card"
                        onClick={() => handleInspectFromCatalog(node)}
                      >
                        <div className="raster-matte">
                          <svg width="150" height="86" viewBox="0 0 150 86" fill="none" aria-hidden="true">
                            <rect x="6" y="6" width="138" height="74" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1" />
                            <rect x="6" y="6" width="138" height="20" fill={DOMAIN_COLORS[node.domain] || '#6366f1'} />
                            <text x="14" y="20" fill="#ffffff" fontSize="11" fontFamily="monospace" fontWeight="700">
                              {node.invCode}
                            </text>
                            <line x1="14" y1="40" x2="108" y2="40" stroke="#ffffff" strokeOpacity="0.72" strokeWidth="1.5" />
                            <line x1="14" y1="54" x2="128" y2="54" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.5" />
                            <line x1="14" y1="68" x2="88" y2="68" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.5" />
                            <circle cx="128" cy="40" r="3.5" fill={DOMAIN_COLORS[node.domain] || '#6366f1'} />
                          </svg>
                        </div>
                        <div className="raster-cell">
                          <strong style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{node.id}</strong>
                          <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>{node.columnCount} cols</span>
                        </div>
                        <div className="raster-cell">
                          <span style={{ color: 'var(--text-muted)', textTransform: 'uppercase' }}>{node.domain}</span>
                          <span>{node.rowCount?.toLocaleString()} rows</span>
                        </div>
                        <div className="raster-cell">
                          <span style={{ color: 'var(--text-muted)' }}>{node.degree} links</span>
                          <strong>{node.invCode}</strong>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="table-wrap" tabIndex={0} role="region" aria-label="Schema catalog list" style={{ maxBlockSize: 560 }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th scope="col">Inv. No.</th>
                          <th scope="col">Table</th>
                          <th scope="col">Domain</th>
                          <th scope="col">Rows</th>
                          <th scope="col">Cols</th>
                          <th scope="col">Links</th>
                          <th scope="col">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCatalogNodes.map((node) => (
                          <tr key={node.id} style={{ cursor: 'pointer' }} onClick={() => handleInspectFromCatalog(node)}>
                            <td><strong>{node.invCode}</strong></td>
                            <th scope="row">{node.id}</th>
                            <td style={{ textTransform: 'uppercase' }}>{node.domain}</td>
                            <td>{node.rowCount?.toLocaleString()}</td>
                            <td>{node.columnCount}</td>
                            <td>{node.degree}</td>
                            <td>
                              <button
                                className="hud-btn"
                                style={{ padding: '3px 8px' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleQueryTableInSqlLab(node.id);
                                }}
                              >
                                SQL
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'sql' && (
          <SqlLab
            initialSql={pendingSql}
            onHighlightTables={handleHighlightFromSql}
            onDatabaseChanged={refreshGraphAndOverview}
          />
        )}
        {activeTab === 'explorer' && <CampusExplorer />}
        {activeTab === 'databricks' && <DatabricksLab />}

        {activeTab === 'archive' && (
          <div className="scroll-view">
            <section className="card">
              <div className="panel-header">
                <div className="card-title">
                  <FolderGit2 size={15} /> Unified Monorepo &amp; Preserved Git Histories
                </div>
                <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>3 MERGED REPOSITORIES</span>
              </div>
              <div className="card-body">
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  All three original database course repositories were migrated via <code>git subtree</code> into{' '}
                  <code>Campus-Database-Universe/projects/</code> with full commit histories intact, and unified into{' '}
                  <code>app/</code>.
                </p>
              </div>
            </section>

            <div className="grid-3">
              {overview?.projects?.map((proj) => (
                <section key={proj.id} className="card">
                  <div className="panel-header">
                    <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                      {proj.name}
                    </strong>
                    <span className={`badge badge-${proj.domain}`}>{proj.tables} tables</span>
                  </div>
                  <div className="card-body">
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.55 }}>
                      {proj.summary}
                    </p>
                    <div className="ledger-grid">
                      <div className="ledger-cell">
                        <div className="ledger-label">Local Path</div>
                        <div style={{ fontSize: 11.5 }}><code>{proj.path}</code></div>
                      </div>
                      <div className="ledger-cell">
                        <div className="ledger-label">Source Repo</div>
                        <div style={{ fontSize: 11.5, wordBreak: 'break-all' }}><code>{proj.originalRepo}</code></div>
                      </div>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
