import { useCallback, useEffect, useState } from 'react';
import {
  Database,
  FolderGit2,
  GitBranch,
  GraduationCap,
  KeyRound,
  Layers,
  Network,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import ObsidianGraph3D from './components/ObsidianGraph3D.jsx';
import SqlLab from './components/SqlLab.jsx';
import CampusExplorer from './components/CampusExplorer.jsx';
import DatabricksLab from './components/DatabricksLab.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('graph');
  const [overview, setOverview] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [tablePreview, setTablePreview] = useState(null);
  const [highlightedTables, setHighlightedTables] = useState([]);
  const [pendingSql, setPendingSql] = useState('');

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

  const switchTab = (tab) => {
    setPendingSql('');
    setActiveTab(tab);
  };

  const handleHighlightFromSql = (tables) => {
    setHighlightedTables(tables);
    setPendingSql('');
    setActiveTab('graph');
  };

  const handleQueryTableInSqlLab = (tableId) => {
    if (!tableId) return;
    setPendingSql(`SELECT * FROM ${tableId} LIMIT 50;`);
    setActiveTab('sql');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Network size={18} color="#fff" />
          </div>
          <div>
            <div className="brand-title">Campus Universe</div>
            <div className="brand-sub">3-in-1 Database Hub</div>
          </div>
        </div>

        <nav className="nav-list">
          <button
            className={`nav-btn ${activeTab === 'graph' ? 'active' : ''}`}
            onClick={() => switchTab('graph')}
          >
            <Network size={16} />
            3D Obsidian Graph
          </button>
          <button
            className={`nav-btn ${activeTab === 'sql' ? 'active' : ''}`}
            onClick={() => switchTab('sql')}
          >
            <Terminal size={16} />
            Cross-Domain SQL Lab
          </button>
          <button
            className={`nav-btn ${activeTab === 'explorer' ? 'active' : ''}`}
            onClick={() => switchTab('explorer')}
          >
            <GraduationCap size={16} />
            Student 360° Journey
          </button>
          <button
            className={`nav-btn ${activeTab === 'databricks' ? 'active' : ''}`}
            onClick={() => switchTab('databricks')}
          >
            <Sparkles size={16} />
            Databricks & NLP
          </button>
          <button
            className={`nav-btn ${activeTab === 'archive' ? 'active' : ''}`}
            onClick={() => switchTab('archive')}
          >
            <FolderGit2 size={16} />
            Migrated Projects
          </button>
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-label">Database Clusters</div>
          <div className="domain-pill">
            <span>
              <span className="domain-dot" style={{ background: '#818cf8' }} />
              UniDB Academic
            </span>
            <strong>{overview?.domainCounts?.academic ?? 11}</strong>
          </div>
          <div className="domain-pill">
            <span>
              <span className="domain-dot" style={{ background: '#34d399' }} />
              WorldPlate Cafeteria
            </span>
            <strong>{overview?.domainCounts?.cafeteria ?? 11}</strong>
          </div>
          <div className="domain-pill">
            <span>
              <span className="domain-dot" style={{ background: '#38bdf8' }} />
              Databricks Lakehouse
            </span>
            <strong>{overview?.domainCounts?.databricks ?? 5}</strong>
          </div>
          <div className="domain-pill">
            <span>
              <span className="domain-dot" style={{ background: '#f472b6' }} />
              Campus Bridges
            </span>
            <strong>{overview?.domainCounts?.bridge ?? 3}</strong>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Layers size={16} color="#a78bfa" />
            <span style={{ fontSize: 13.5, fontWeight: 600 }}>Campus-Database-Universe</span>
          </div>
          <div className="topbar-stats">
            <span className="stat-chip">
              <Database size={13} color="#818cf8" />
              Tables: <strong>{overview?.totalTables ?? '—'}</strong>
            </span>
            <span className="stat-chip">
              <GitBranch size={13} color="#f472b6" />
              Relationships: <strong>{overview?.totalRelationships ?? '—'}</strong>
            </span>
            <span className="stat-chip">
              Total Rows: <strong>{overview ? overview.totalRows.toLocaleString() : '—'}</strong>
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
                <aside className="inspector-drawer">
                  <div className="inspector-header">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <strong style={{ fontSize: 15 }}>{selectedNode.id}</strong>
                        <span className={`badge badge-${selectedNode.domain}`}>{selectedNode.domain}</span>
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                        {selectedNode.description}
                      </p>
                    </div>
                    <button
                      className="hud-btn"
                      style={{ padding: 6 }}
                      onClick={() => handleSelectNode(null)}
                      title="Close inspector"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="inspector-body">
                    <div style={{ display: 'flex', gap: 8 }}>
                      <span className="stat-chip">
                        Rows: <strong>{selectedNode.rowCount?.toLocaleString()}</strong>
                      </span>
                      <span className="stat-chip">
                        Columns: <strong>{selectedNode.columnCount}</strong>
                      </span>
                      <span className="stat-chip">
                        Links: <strong>{selectedNode.degree}</strong>
                      </span>
                    </div>

                    <button
                      className="btn-primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => handleQueryTableInSqlLab(selectedNode.id)}
                      title={`Open ${selectedNode.id} in Cross-Domain SQL Lab`}
                    >
                      <Terminal size={14} />
                      Query in SQL Lab
                    </button>

                    <div>
                      <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>
                        Schema Columns
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {selectedNode.columns?.map((col) => (
                          <div
                            key={col.name}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '5px 8px',
                              borderRadius: 6,
                              background: 'rgba(255,255,255,0.03)',
                              fontSize: 12,
                            }}
                          >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                              {col.pk && <KeyRound size={11} color="#fbbf24" />}
                              {col.name}
                            </span>
                            <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{col.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {tablePreview && (
                      <div>
                        <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>
                          Live Sample Rows ({tablePreview.rows.length} of {tablePreview.totalRows.toLocaleString()})
                        </div>
                        <div className="table-wrap" style={{ maxHeight: 240 }}>
                          <table className="data-table">
                            <thead>
                              <tr>
                                {tablePreview.columns.map((c) => (
                                  <th key={c.name}>{c.name}</th>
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
              <div className="card">
                <div className="card-title">
                  <FolderGit2 size={17} color="#a78bfa" /> Unified Monorepo & Preserved Git Histories
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  All three original database course repositories were migrated via <code>git subtree</code> into{' '}
                  <code>Campus-Database-Universe/projects/</code> with 100% of original files and commit histories intact.
                </p>
              </div>
              <div className="grid-3">
                {overview?.projects?.map((proj) => (
                  <div key={proj.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <strong style={{ fontSize: 14 }}>{proj.name}</strong>
                      <span className={`badge badge-${proj.domain}`}>{proj.tables} tables</span>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 10, lineHeight: 1.5 }}>
                      {proj.summary}
                    </p>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div>
                        Local path: <code>{proj.path}</code>
                      </div>
                      <div>
                        Source repo: <code>{proj.originalRepo}</code>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
