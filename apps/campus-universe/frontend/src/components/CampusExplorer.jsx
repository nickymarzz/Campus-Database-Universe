import React, { useEffect, useState } from 'react';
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
      <div className="card">
        <div className="card-title">
          <GraduationCap size={17} color="#818cf8" />
          Student 360° Campus Ecosystem Explorer
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 14 }}>
          Select any University student to trace their live interconnected records across{' '}
          <strong style={{ color: '#a5b4fc' }}>UniDB (Academics)</strong>,{' '}
          <strong style={{ color: '#6ee7b7' }}>WorldPlate (Cafeteria)</strong>, and{' '}
          <strong style={{ color: '#7dd3fc' }}>Databricks (Campus Store)</strong>.
        </p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {students.map((s) => (
            <button
              key={s.student_id}
              className={`hud-btn ${selectedId === s.student_id ? 'active' : ''}`}
              onClick={() => setSelectedId(s.student_id)}
            >
              <strong>{s.name}</strong>
              <span style={{ color: 'var(--text-muted)' }}>· {s.dept_name}</span>
            </button>
          ))}
        </div>
      </div>

      {journey && (
        <div className="grid-3">
          {/* Domain 1: UniDB */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div className="card-title" style={{ marginBottom: 0 }}>
                <BookOpen size={16} color="#818cf8" /> Academic Core
              </div>
              <span className="badge badge-academic">UniDB</span>
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: 12 }}>
              <div>
                <strong style={{ color: '#fff' }}>{journey.student.name}</strong> (ID: {journey.student.student_id})
              </div>
              <div>
                Department: <strong style={{ color: '#fff' }}>{journey.student.dept_name}</strong> ({journey.student.dept_building} Hall)
              </div>
              <div>
                Credits Earned: <strong style={{ color: '#fff' }}>{journey.student.tot_cred}</strong> · Advisor:{' '}
                <strong style={{ color: '#fff' }}>{journey.student.advisor_name || 'Unassigned'}</strong>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Title</th>
                    <th>Grade</th>
                    <th>Room</th>
                  </tr>
                </thead>
                <tbody>
                  {journey.courses.map((c, idx) => (
                    <tr key={idx}>
                      <td>{c.course_id}</td>
                      <td>{c.title}</td>
                      <td>{c.grade}</td>
                      <td>
                        {c.building} {c.room_number}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Domain 2: WorldPlate Cafeteria */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div className="card-title" style={{ marginBottom: 0 }}>
                <Utensils size={16} color="#34d399" /> Campus Cafeteria
              </div>
              <span className="badge badge-cafeteria">WorldPlate</span>
            </div>
            {journey.dinerProfile && (
              <div style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: 12 }}>
                <div>
                  Culinary Handle: <strong style={{ color: '#6ee7b7' }}>@{journey.dinerProfile.username}</strong>
                </div>
                <div>
                  Meal Plan: <strong style={{ color: '#fff' }}>{journey.dinerProfile.meal_plan}</strong>
                </div>
                <div>
                  Favorite Hall: <strong style={{ color: '#fff' }}>{journey.dinerProfile.favorite_building}</strong>
                </div>
              </div>
            )}
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Recipe</th>
                    <th>Period</th>
                    <th>KRW</th>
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

          {/* Domain 3: Databricks Campus Store */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div className="card-title" style={{ marginBottom: 0 }}>
                <ShoppingBag size={16} color="#38bdf8" /> Campus Store Lakehouse
              </div>
              <span className="badge badge-databricks">Databricks</span>
            </div>
            {journey.storeProfile && (
              <div style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: 12 }}>
                <div>
                  Customer ID: <strong style={{ color: '#7dd3fc' }}>{journey.storeProfile.customer_id}</strong> (
                  {journey.storeProfile.home_city})
                </div>
                <div>
                  Campus Tier: <strong style={{ color: '#fff' }}>{journey.storeProfile.campus_card_tier}</strong>
                </div>
                <div>
                  Net Store Spend:{' '}
                  <strong style={{ color: '#fbbf24' }}>
                    ₩{Number(journey.totalStoreSpendKrw).toLocaleString()}
                  </strong>
                </div>
              </div>
            )}
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>KRW</th>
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
        </div>
      )}
    </div>
  );
}
