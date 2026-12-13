import { useEffect, useState } from 'react';
import { Download, FileCode2, FileText, Play } from 'lucide-react';

export default function DatabricksLab() {
  const [notebooks, setNotebooks] = useState([]);
  const [selectedNb, setSelectedNb] = useState(null);
  const [cellResult, setCellResult] = useState(null);
  const [cellError, setCellError] = useState('');

  const [nlpFile, setNlpFile] = useState('sejong');
  const [nlpData, setNlpData] = useState(null);

  useEffect(() => {
    fetch('/api/notebooks')
      .then((r) => r.json())
      .then((list) => {
        setNotebooks(list);
        if (list.length > 0) setSelectedNb(list[0]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(`/api/nlp/analyze?file=${nlpFile}`)
      .then((r) => r.json())
      .then(setNlpData)
      .catch(() => {});
  }, [nlpFile]);

  const runCellSql = async (sqlText) => {
    setCellError('');
    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sqlText, notebook: selectedNb?.name || '' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCellError(data.detail || 'Execution failed');
        setCellResult(null);
      } else {
        setCellResult(data);
      }
    } catch (e) {
      setCellError(String(e));
    }
  };

  const maxWordCount = nlpData?.wordFrequencies?.[0]?.count || 1;

  return (
    <div className="scroll-view">
      <div className="grid-2">
        {/* Sejong University NLP Corpus */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div className="card-title" style={{ marginBottom: 0 }}>
              <FileText size={16} color="#38bdf8" /> Sejong University NLP Corpus
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className={`hud-btn ${nlpFile === 'sejong' ? 'active' : ''}`}
                onClick={() => setNlpFile('sejong')}
              >
                sejong.txt
              </button>
              <button
                className={`hud-btn ${nlpFile === 'sejong_wikipedia' ? 'active' : ''}`}
                onClick={() => setNlpFile('sejong_wikipedia')}
              >
                wikipedia.txt
              </button>
              <a
                className="hud-btn"
                href={`/api/nlp/export?file=${nlpFile}`}
                download
                style={{ textDecoration: 'none' }}
              >
                <Download size={13} /> CSV
              </a>
            </div>
          </div>

          {nlpData && (
            <>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14, fontSize: 12 }}>
                <span className="stat-chip">
                  Words: <strong>{nlpData.totalWords.toLocaleString()}</strong>
                </span>
                <span className="stat-chip">
                  Sentences: <strong>{nlpData.totalSentences}</strong>
                </span>
                <span className="stat-chip">
                  &quot;Sejong&quot; Mentions: <strong>{nlpData.sejongSentencesCount}</strong>
                </span>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 8 }}>
                  Top Keywords (Spark NLP Pipeline)
                </div>
                {nlpData.wordFrequencies.slice(0, 12).map((w) => (
                  <div key={w.word} className="bar-row">
                    <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {w.word}
                    </span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${(w.count / maxWordCount) * 100}%` }} />
                    </div>
                    <span style={{ textAlign: 'right', color: '#7dd3fc' }}>{w.count}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Databricks Notebooks */}
        <div className="card">
          <div className="card-title">
            <FileCode2 size={16} color="#38bdf8" /> Preserved Databricks Notebooks ({notebooks.length})
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {notebooks.map((nb) => (
              <button
                key={nb.name}
                className={`hud-btn ${selectedNb?.name === nb.name ? 'active' : ''}`}
                onClick={() => {
                  setSelectedNb(nb);
                  setCellResult(null);
                  setCellError('');
                }}
              >
                {nb.name} ({nb.cellCount})
              </button>
            ))}
          </div>

          <div style={{ maxHeight: 420, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {selectedNb?.cells
              .filter((c) => c.source.trim().length > 0)
              .map((cell) => (
                <div
                  key={cell.id}
                  style={{
                    background: '#0b0e17',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 8,
                    padding: '9px 11px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                      Cell #{cell.id + 1} · {cell.type}
                    </span>
                    {cell.isQuery && cell.sqlContent && (
                      <button
                        className="btn-primary"
                        style={{ padding: '4px 9px', fontSize: 11 }}
                        onClick={() => runCellSql(cell.sqlContent)}
                      >
                        <Play size={11} /> Run SQL
                      </button>
                    )}
                  </div>
                  <pre
                    style={{
                      fontSize: 11.5,
                      color: '#cbd5e1',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      fontFamily: 'Consolas, monospace',
                      maxHeight: 200,
                      overflowY: 'auto',
                    }}
                  >
                    {cell.source}
                  </pre>
                </div>
              ))}
          </div>
        </div>
      </div>

      {cellError && (
        <div
          className="card"
          style={{ borderColor: 'rgba(239,68,68,0.45)', color: '#fca5a5', fontSize: 12.5 }}
        >
          {cellError}
        </div>
      )}

      {cellResult && (
        <div className="card">
          <div className="card-title">
            Notebook SQL Output ({cellResult.rowCount} rows · {cellResult.executionTimeMs} ms)
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {cellResult.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cellResult.rows.slice(0, 40).map((r, i) => (
                  <tr key={i}>
                    {r.map((v, j) => (
                      <td key={j}>{v === null ? 'NULL' : String(v)}</td>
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
