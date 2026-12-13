import { useCallback, useEffect, useState } from 'react';
import { Clock, Database, Play, RotateCcw, Sparkles, Terminal } from 'lucide-react';

export default function SqlLab({ initialSql = '', onHighlightTables, onDatabaseChanged }) {
  const [presets, setPresets] = useState([]);
  const [sql, setSql] = useState(initialSql);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);

  const executeSql = useCallback(
    async (queryText) => {
      if (!queryText || !queryText.trim()) return;
      setRunning(true);
      setError('');
      try {
        const res = await fetch('/api/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: queryText }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.detail || 'Query failed');
          setResult(null);
        } else {
          setResult(data);
          if (data.mutated && onDatabaseChanged) {
            onDatabaseChanged();
          }
        }
      } catch (e) {
        setError(String(e));
      } finally {
        setRunning(false);
      }
    },
    [onDatabaseChanged]
  );

  useEffect(() => {
    let cancelled = false;
    fetch('/api/presets')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setPresets(data);
        if (data.length > 0) {
          setSql((current) => current || data[0].sql);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!initialSql) return;
    let cancelled = false;
    fetch('/api/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: initialSql }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.detail || 'Query failed');
          setResult(null);
        } else {
          setError('');
          setResult(data);
          if (data.mutated && onDatabaseChanged) {
            onDatabaseChanged();
          }
        }
      })
      .catch((e) => {
        if (!cancelled) setError(String(e));
      });
    return () => {
      cancelled = true;
    };
  }, [initialSql, onDatabaseChanged]);

  const resetDb = async () => {
    await fetch('/api/reset', { method: 'POST' });
    setError('');
    if (onDatabaseChanged) onDatabaseChanged();
    executeSql(sql);
  };

  return (
    <div className="scroll-view">
      <div className="card">
        <div className="card-title">
          <Terminal size={16} color="#a78bfa" />
          Cross-Domain SQL & Spark SQL Playground
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 12 }}>
          Query across all 30 tables simultaneously — join UniDB students with WorldPlate cafeteria recipes and
          Databricks campus store orders in one SQL statement.
        </p>

        <div className="preset-grid" style={{ marginBottom: 14 }}>
          {presets.map((p) => (
            <button
              key={p.id}
              className="preset-card"
              onClick={() => {
                setSql(p.sql);
                executeSql(p.sql);
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                <span className={`badge badge-${p.domain}`}>{p.domain}</span>
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 3 }}>
                {p.title}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.4 }}>{p.description}</div>
            </button>
          ))}
        </div>

        <textarea
          className="sql-editor"
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          placeholder="Write any SQL or %sql Spark query across UniDB, WorldPlate, and Databricks..."
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => executeSql(sql)} disabled={running}>
            <Play size={14} />
            {running ? 'Running...' : 'Run Query'}
          </button>

          {result?.touchedTables?.length > 0 && (
            <button
              className="btn-secondary"
              onClick={() => onHighlightTables(result.touchedTables)}
              title="Switch to 3D Obsidian Graph and highlight tables touched by this query"
            >
              <Sparkles size={14} color="#fbbf24" />
              Trace {result.touchedTables.length} Tables in 3D Graph
            </button>
          )}

          <button className="btn-secondary" onClick={resetDb}>
            <RotateCcw size={13} />
            Reset Sandbox DB
          </button>

          {result && (
            <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 12 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Database size={13} /> {result.rowCount} rows
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Clock size={13} /> {result.executionTimeMs} ms
              </span>
            </span>
          )}
        </div>

        {error && (
          <div
            style={{
              marginTop: 12,
              padding: '10px 12px',
              borderRadius: 8,
              background: 'rgba(239, 68, 68, 0.14)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#fca5a5',
              fontSize: 12.5,
            }}
          >
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
            <div className="card-title" style={{ marginBottom: 0 }}>
              Query Results ({result.rowCount} rows)
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {result.touchedTables.map((t) => (
                <span key={t} className="badge badge-academic" style={{ textTransform: 'none' }}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {result.columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((val, j) => (
                      <td key={j}>{val === null || val === undefined ? 'NULL' : String(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
