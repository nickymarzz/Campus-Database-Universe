import { useEffect, useState } from 'react';
import { Download, FileCode2, FileText, Play, X } from 'lucide-react';

function renderOutputBlock(out, idx) {
  if (out.kind === 'table') {
    return (
      <div
        key={idx}
        className="table-wrap"
        tabIndex={0}
        role="region"
        aria-label="Saved notebook table output"
        style={{ maxBlockSize: 300 }}
      >
        <table className="data-table">
          {out.columns?.length > 0 && (
            <thead>
              <tr>
                {out.columns.map((c, ci) => (
                  <th key={`${c}-${ci}`} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {(out.rows || []).map((r, ri) => (
              <tr key={ri}>
                {r.map((v, vi) => (
                  <td key={vi}>{v === null || v === undefined ? 'NULL' : String(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (out.kind === 'image') {
    return (
      <div key={idx} className="cell-output-img-wrap">
        <img
          src={`data:${out.mime || 'image/png'};base64,${out.data}`}
          alt="Saved notebook chart output"
          className="cell-output-img"
        />
      </div>
    );
  }

  if (out.kind === 'error') {
    return (
      <div key={idx} className="error-box">
        {out.text}
      </div>
    );
  }

  return (
    <pre key={idx} className="cell-output-pre">
      {out.text}
    </pre>
  );
}

export default function DatabricksLab() {
  const [notebooks, setNotebooks] = useState([]);
  const [selectedNb, setSelectedNb] = useState(null);
  const [liveResults, setLiveResults] = useState({});
  const [liveErrors, setLiveErrors] = useState({});
  const [runningCellId, setRunningCellId] = useState(null);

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

  const runCellSql = async (cellId, sqlText) => {
    setRunningCellId(cellId);
    setLiveErrors((prev) => {
      const next = { ...prev };
      delete next[cellId];
      return next;
    });
    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sqlText, notebook: selectedNb?.name || '' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLiveErrors((prev) => ({ ...prev, [cellId]: data.detail || 'Execution failed' }));
        setLiveResults((prev) => {
          const next = { ...prev };
          delete next[cellId];
          return next;
        });
      } else {
        setLiveResults((prev) => ({ ...prev, [cellId]: data }));
      }
    } catch (e) {
      setLiveErrors((prev) => ({ ...prev, [cellId]: String(e) }));
    } finally {
      setRunningCellId(null);
    }
  };

  const clearLiveCell = (cellId) => {
    setLiveResults((prev) => {
      const next = { ...prev };
      delete next[cellId];
      return next;
    });
    setLiveErrors((prev) => {
      const next = { ...prev };
      delete next[cellId];
      return next;
    });
  };

  const maxWordCount = nlpData?.wordFrequencies?.[0]?.count || 1;

  return (
    <div className="scroll-view">
      {/* Full-width Preserved Databricks Notebooks for maximum readability */}
      <section className="card">
        <div className="panel-header">
          <div className="card-title">
            <FileCode2 size={14} /> Preserved Databricks Notebooks ({notebooks.length})
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>FULL-WIDTH · SAVED &amp; LIVE OUTPUTS</span>
        </div>

        <div className="card-body">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
            {notebooks.map((nb) => (
              <button
                key={nb.name}
                className={`hud-btn ${selectedNb?.name === nb.name ? 'active' : ''}`}
                onClick={() => {
                  setSelectedNb(nb);
                  setLiveResults({});
                  setLiveErrors({});
                }}
              >
                {nb.name} ({nb.cellCount})
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {selectedNb?.cells
              .filter((c) => c.source.trim().length > 0)
              .map((cell) => {
                const liveRes = liveResults[cell.id];
                const liveErr = liveErrors[cell.id];
                const savedOutputs = cell.outputs || [];

                return (
                  <article key={cell.id} className="code-cell">
                    <div className="code-cell-head">
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                        IN [{cell.id + 1}] · {cell.type}
                      </span>
                      {cell.isQuery && cell.sqlContent && (
                        <button
                          className="btn-primary"
                          style={{ padding: '4px 10px', fontSize: 10.5 }}
                          disabled={runningCellId === cell.id}
                          onClick={() => runCellSql(cell.id, cell.sqlContent)}
                        >
                          <Play size={10} /> {runningCellId === cell.id ? 'Running...' : 'Run SQL'}
                        </button>
                      )}
                    </div>

                    <div className="code-cell-input">
                      <pre>{cell.source}</pre>
                    </div>

                    {liveErr && (
                      <div className="cell-output cell-output-live">
                        <div className="cell-output-header">
                          <span>OUT [{cell.id + 1}] · Live Execution Error</span>
                          <button className="cell-output-clear" onClick={() => clearLiveCell(cell.id)} title="Dismiss">
                            <X size={11} />
                          </button>
                        </div>
                        <div className="error-box">{liveErr}</div>
                      </div>
                    )}

                    {liveRes && (
                      <div className="cell-output cell-output-live">
                        <div className="cell-output-header">
                          <span>
                            OUT [{cell.id + 1}] · Live SQL ({liveRes.rowCount} rows · {liveRes.executionTimeMs} ms)
                          </span>
                          <button className="cell-output-clear" onClick={() => clearLiveCell(cell.id)} title="Clear live output">
                            <X size={11} />
                          </button>
                        </div>
                        <div className="table-wrap" tabIndex={0} role="region" aria-label={`Live output cell ${cell.id + 1}`} style={{ maxBlockSize: 300 }}>
                          <table className="data-table">
                            <thead>
                              <tr>
                                {liveRes.columns.map((c) => (
                                  <th key={c} scope="col">
                                    {c}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {liveRes.rows.slice(0, 40).map((r, i) => (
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

                    {savedOutputs.length > 0 && (
                      <div className="cell-output">
                        <div className="cell-output-header">
                          <span>OUT [{cell.id + 1}] · Saved Notebook Output</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          {savedOutputs.map((out, idx) => renderOutputBlock(out, idx))}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
          </div>
        </div>
      </section>

      {/* Sejong University NLP Corpus */}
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
            <div className="grid-2">
              <div className="ledger-grid" style={{ alignSelf: 'start' }}>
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
                    fontSize: 10.5,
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
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
