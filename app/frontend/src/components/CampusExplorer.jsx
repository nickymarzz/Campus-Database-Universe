import { useEffect, useState } from 'react';
import { BookOpen, GraduationCap, ShoppingBag, Utensils } from 'lucide-react';

export default function CampusExplorer() {
  const [students, setStudents] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [journey, setJourney] = useState(null);

  useEffect(() => {
    fetch('/api/students')
      .then((r) => r.json())
      .then((list) => {
        setStudents(list);
        if (list.length > 0) setSelectedId(list[0].student_id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    fetch(`/api/students/${selectedId}/journey`)
      .then((r) => r.json())
      .then(setJourney)
      .catch(() => {});
  }, [selectedId]);

  return (
    <div className="scroll-view">
      <section className="card">
        <div className="panel-header">
          <div className="card-title">
            <GraduationCap size={15} />
            Student 360° Campus Ecosystem Ledger
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{students.length} ENROLLED PROFILES</span>
        </div>

        <div className="card-body">
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 14 }}>
            Select any University student to trace interconnected records across <strong>UniDB (Academics)</strong>,{' '}
            <strong>WorldPlate (Cafeteria)</strong>, and <strong>Databricks (Campus Store)</strong>.
          </p>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {students.map((s) => (
              <button
                key={s.student_id}
                className={`hud-btn ${selectedId === s.student_id ? 'active' : ''}`}
                onClick={() => setSelectedId(s.student_id)}
              >
                <span>{s.name}</span>
                <span style={{ opacity: 0.7 }}>· {s.dept_name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {journey && (
        <div className="grid-3">
          <section className="card">
            <div className="panel-header">
              <div className="card-title">
                <BookOpen size={14} /> Academic Core
              </div>
              <span className="badge badge-academic">UniDB</span>
            </div>
            <div className="card-body">
              <div className="ledger-grid" style={{ marginBottom: 14 }}>
                <div className="ledger-cell">
                  <div className="ledger-label">Student</div>
                  <div className="ledger-value">{journey.student.name} ({journey.student.student_id})</div>
                </div>
                <div className="ledger-cell">
                  <div className="ledger-label">Department</div>
                  <div className="ledger-value">{journey.student.dept_name}</div>
                </div>
                <div className="ledger-cell">
                  <div className="ledger-label">Credits</div>
                  <div className="ledger-value">{journey.student.tot_cred}</div>
                </div>
                <div className="ledger-cell">
                  <div className="ledger-label">Advisor</div>
                  <div className="ledger-value">{journey.student.advisor_name || 'Unassigned'}</div>
                </div>
              </div>
              <div className="table-wrap" tabIndex={0} role="region" aria-label="Student courses">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Course</th>
                      <th scope="col">Title</th>
                      <th scope="col">Grade</th>
                      <th scope="col">Room</th>
                    </tr>
                  </thead>
                  <tbody>
                    {journey.courses.map((c, idx) => (
                      <tr key={idx}>
                        <td>{c.course_id}</td>
                        <td>{c.title}</td>
                        <td><strong>{c.grade}</strong></td>
                        <td>{c.building} {c.room_number}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="panel-header">
              <div className="card-title">
                <Utensils size={14} /> Campus Cafeteria
              </div>
              <span className="badge badge-cafeteria">WorldPlate</span>
            </div>
            <div className="card-body">
              {journey.dinerProfile && (
                <div className="ledger-grid" style={{ marginBottom: 14 }}>
                  <div className="ledger-cell">
                    <div className="ledger-label">Culinary Handle</div>
                    <div className="ledger-value">@{journey.dinerProfile.username}</div>
                  </div>
                  <div className="ledger-cell">
                    <div className="ledger-label">Meal Plan</div>
                    <div className="ledger-value">{journey.dinerProfile.meal_plan}</div>
                  </div>
                  <div className="ledger-cell" style={{ gridColumn: 'span 2' }}>
                    <div className="ledger-label">Favorite Hall</div>
                    <div className="ledger-value">{journey.dinerProfile.favorite_building}</div>
                  </div>
                </div>
              )}
              <div className="table-wrap" tabIndex={0} role="region" aria-label="Cafeteria meals">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Recipe</th>
                      <th scope="col">Period</th>
                      <th scope="col">KRW</th>
                    </tr>
                  </thead>
                  <tbody>
                    {journey.cafeteriaMeals.map((m) => (
                      <tr key={m.meal_log_id}>
                        <td>{m.title}</td>
                        <td>{m.meal_period}</td>
                        <td>₩{Number(m.price_krw).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="panel-header">
              <div className="card-title">
                <ShoppingBag size={14} /> Campus Store Lakehouse
              </div>
              <span className="badge badge-databricks">Databricks</span>
            </div>
            <div className="card-body">
              {journey.storeProfile && (
                <div className="ledger-grid" style={{ marginBottom: 14 }}>
                  <div className="ledger-cell">
                    <div className="ledger-label">Customer ID</div>
                    <div className="ledger-value">
                      {journey.storeProfile.customer_id} ({journey.storeProfile.home_city})
                    </div>
                  </div>
                  <div className="ledger-cell">
                    <div className="ledger-label">Campus Tier</div>
                    <div className="ledger-value">{journey.storeProfile.campus_card_tier}</div>
                  </div>
                  <div className="ledger-cell" style={{ gridColumn: 'span 2' }}>
                    <div className="ledger-label">Net Store Spend</div>
                    <div className="ledger-value">₩{Number(journey.totalStoreSpendKrw).toLocaleString()}</div>
                  </div>
                </div>
              )}
              <div className="table-wrap" tabIndex={0} role="region" aria-label="Store orders">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Product</th>
                      <th scope="col">Category</th>
                      <th scope="col">KRW</th>
                    </tr>
                  </thead>
                  <tbody>
                    {journey.storeOrders.slice(0, 8).map((o, idx) => (
                      <tr key={idx}>
                        <td>{o.product_name}</td>
                        <td>{o.category}</td>
                        <td>₩{Number(o.sales_amount_krw).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
