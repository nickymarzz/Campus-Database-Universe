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
        <section className="card">
          <div className="panel-header">
            <div className="card-title">
              <FileText size={14} /> Sejong University NLP Corpus
            </div>
            <div style={{ display: 'flex', gap: 6, paddingBlock: 6 }}>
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
                <Download size={12} /> CSV
              </a>
            </div>
          </div>

          <div className="card-body">
            {nlpData && (
              <>
                <div className="ledger-grid" style={{ marginBottom: 14 }}>
                  <div className="ledger-cell">
                    <div className="ledger-label">Total Words</div>
                    <div className="ledger-value">{nlpData.totalWords.toLocaleString()}</div>
                  </div>
                  <div className="ledger-cell">
                    <div className="ledger-label">Sentences</div>
                    <div className="ledger-value">{nlpData.totalSentences}</div>
                  </div>
                  <div className="ledger-cell" style={{ gridColumn: 'span 2' }}>
                    <div className="ledger-label">&quot;Sejong&quot; Mentions</div>
                    <div className="ledger-value">{nlpData.sejongSentencesCount} sentences</div>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: 'var(--text-muted)',
                      marginBottom: 8,
                    }}
                  >
                    Top Keywords (Spark NLP Pipeline)
                  </div>
                  {nlpData.wordFrequencies.slice(0, 12).map((w) => (
                    <div key={w.word} className="bar-row">
                      <span style={{ color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {w.word}
                      </span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${(w.count / maxWordCount) * 100}%` }} />
                      </div>
                      <span style={{ textAlign: 'right', fontWeight: 600 }}>{w.count}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        <section className="card">
          <div className="panel-header">
            <div className="card-title">
              <FileCode2 size={14} /> Preserved Databricks Notebooks ({notebooks.length})
            </div>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>INLINE SPARK SQL</span>
          </div>

          <div className="card-body">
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

            <div style={{ maxBlockSize: 420, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {selectedNb?.cells
                .filter((c) => c.source.trim().length > 0)
                .map((cell) => (
                  <div key={cell.id} className="code-cell">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: 10.5, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Cell #{cell.id + 1} · {cell.type}
                      </span>
                      {cell.isQuery && cell.sqlContent && (
                        <button
                          className="btn-primary"
                          style={{ padding: '4px 9px', fontSize: 10.5 }}
                          onClick={() => runCellSql(cell.sqlContent)}
                        >
                          <Play size={10} /> Run SQL
                        </button>
                      )}
                    </div>
                    <pre>{cell.source}</pre>
                  </div>
                ))}
            </div>
          </div>
        </section>
      </div>

      {cellError && <div className="error-box">{cellError}</div>}

      {cellResult && (
        <section className="card">
          <div className="panel-header">
            <div className="card-title">
              Notebook SQL Output ({cellResult.rowCount} rows · {cellResult.executionTimeMs} ms)
            </div>
          </div>
          <div className="card-body">
            <div className="table-wrap" tabIndex={0} role="region" aria-label="Notebook SQL output">
              <table className="data-table">
                <thead>
                  <tr>
                    {cellResult.columns.map((c) => (
                      <th key={c} scope="col">{c}</th>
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
        </section>
      )}
    </div>
  );
}
