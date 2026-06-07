import { useState, useRef } from 'react';
import PageHeader from '../components/PageHeader';
import { Btn, Card, CardTitle, Alert, Badge, Table, Td } from '../components/UI';
import api from '../utils/api';

export default function ImportStudents() {
  const [file,     setFile]     = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [alert,    setAlert]    = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const pickFile = (f) => {
    if (!f) return;
    const ok = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
    ];
    if (!ok.includes(f.type) && !f.name.match(/\.(xlsx|xls)$/i)) {
      setAlert({ msg: 'Only .xlsx or .xls files are accepted', type: 'danger' });
      return;
    }
    setFile(f);
    setResult(null);
    setAlert(null);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files[0]);
  };

  const doUpload = async () => {
    if (!file) return setAlert({ msg: 'Please select an Excel file first', type: 'danger' });
    setLoading(true);
    setResult(null);
    setAlert(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/import/students', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data);
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    } catch (e) {
      setAlert({ msg: e.response?.data?.message || 'Upload failed', type: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const res = await api.get('/import/template', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a   = document.createElement('a');
      a.href     = url;
      a.download = 'gymkhana_student_template.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setAlert({ msg: 'Failed to download template', type: 'danger' });
    }
  };

  const clearAll = () => {
    setFile(null);
    setResult(null);
    setAlert(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="fade-in">
      <PageHeader title="IMPORT STUDENTS" subtitle="// Bulk Upload via Excel" />
      <div style={{ padding: '28px 36px' }}>

        {alert && <Alert message={alert.msg} type={alert.type} />}

        {/* ── How It Works ────────────────────────────────────── */}
        <Card style={{ marginBottom: 24, borderLeft: '3px solid var(--accent)' }}>
          <CardTitle>How It Works</CardTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 20, marginBottom: 20 }}>
            {[
              ['1', '↓ Download Template', 'Get the sample Excel with correct column headers already set up'],
              ['2', '✏ Fill in Students',  'Add USN, Name, Dept, Year, Email, Phone for each student row'],
              ['3', '↑ Upload Excel',       'Upload the filled sheet. Accounts are created automatically'],
              ['4', '🔑 Default Password',  'Each student logs in with their USN as password (e.g. CS21001)'],
            ].map(([num, title, desc]) => (
              <div key={num} style={{ display: 'flex', gap: 12 }}>
                <div style={{ width: 28, height: 28, background: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue,sans-serif', color: 'var(--black)', fontSize: 14, flexShrink: 0, marginTop: 2 }}>{num}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--white)', marginBottom: 4 }}>{title}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
          <Btn variant="outline" size="sm" onClick={downloadTemplate}>↓ Download Sample Template</Btn>
        </Card>

        {/* ── Column Reference ────────────────────────────────── */}
        <Card style={{ marginBottom: 24 }}>
          <CardTitle>Excel Column Reference</CardTitle>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--steel)' }}>
                  {['Column Header', 'Required?', 'Example Value', 'Notes'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--muted)', fontFamily: 'Space Mono,monospace', fontWeight: 400 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['USN',        'Yes', 'CS21001',           'Also: Roll No, RollNo, RegNo'],
                  ['Name',       'Yes', 'Rahul Verma',        'Full name of the student'],
                  ['Email',      'No',  'rahul@college.edu',  'Auto-set to USN@college.edu if blank'],
                  ['Department', 'No',  'CSE',                'Also: Dept, Branch'],
                  ['Year',       'No',  '3rd Year',           'Also: Sem, Semester'],
                  ['Phone',      'No',  '9876543210',         '10-digit number. Skipped if invalid'],
                ].map(([col, req, ex, note]) => (
                  <tr key={col} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '11px 14px', fontFamily: 'Space Mono,monospace', fontSize: 12, color: 'var(--accent)' }}>{col}</td>
                    <td style={{ padding: '11px 14px' }}><Badge variant={req === 'Yes' ? 'danger' : 'gray'}>{req}</Badge></td>
                    <td style={{ padding: '11px 14px', fontFamily: 'Space Mono,monospace', fontSize: 12, color: 'var(--silver)' }}>{ex}</td>
                    <td style={{ padding: '11px 14px', fontSize: 12, color: 'var(--muted)' }}>{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* ── Upload Zone ──────────────────────────────────────── */}
        <Card style={{ marginBottom: 24 }}>
          <CardTitle>Upload Excel File</CardTitle>

          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={()  => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            style={{
              border:     `2px dashed ${dragging ? 'var(--accent)' : file ? 'var(--success)' : 'var(--border)'}`,
              borderRadius: 4, padding: '44px 20px', textAlign: 'center',
              cursor: 'pointer', marginBottom: 16,
              background: dragging ? 'rgba(232,255,71,0.03)' : file ? 'rgba(46,213,115,0.03)' : 'var(--iron)',
              transition: 'all 0.2s',
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 12 }}>{file ? '📋' : '📊'}</div>
            {file ? (
              <>
                <div style={{ fontWeight: 600, color: 'var(--white)', marginBottom: 6 }}>{file.name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{(file.size / 1024).toFixed(1)} KB · Click to change file</div>
              </>
            ) : (
              <>
                <div style={{ fontWeight: 600, color: 'var(--white)', marginBottom: 6 }}>Drag & drop your Excel file here</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>or click to browse · .xlsx / .xls · Max 5 MB</div>
              </>
            )}
            <input ref={inputRef} type="file" accept=".xlsx,.xls" style={{ display: 'none' }} onChange={e => pickFile(e.target.files[0])} />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <Btn onClick={doUpload} disabled={!file || loading}>
              {loading ? 'Importing…' : '↑ Import Students'}
            </Btn>
            {(file || result) && (
              <Btn variant="outline" onClick={clearAll}>Clear</Btn>
            )}
          </div>
        </Card>

        {/* ── Results ──────────────────────────────────────────── */}
        {result && (
          <div className="fade-in">

            {/* Summary bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24 }}>
              {[
                { label: 'Added',   count: result.added.length,   color: 'var(--success)', bg: 'rgba(46,213,115,0.08)'  },
                { label: 'Skipped', count: result.skipped.length, color: 'var(--accent2)', bg: 'rgba(255,107,53,0.08)'  },
                { label: 'Errors',  count: result.errors.length,  color: 'var(--danger)',  bg: 'rgba(255,71,87,0.08)'   },
              ].map(s => (
                <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.color}33`, borderRadius: 4, padding: 20, textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '2.4rem', color: s.color, lineHeight: 1 }}>{s.count}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 2, textTransform: 'uppercase', fontFamily: 'Space Mono,monospace', marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Added students table */}
            {result.added.length > 0 && (
              <Card style={{ marginBottom: 16 }}>
                <CardTitle>Successfully Added ({result.added.length})</CardTitle>
                <div style={{ overflowX: 'auto' }}>
                  <Table
                    headers={['USN', 'Name', 'Email', 'Dept', 'Year', 'Phone', 'Default Password']}
                    rows={result.added.map((s, i) => (
                      <tr key={i}>
                        <Td mono><span style={{ color: 'var(--accent)' }}>{s.rollNo}</span></Td>
                        <Td><strong style={{ color: 'var(--white)' }}>{s.name}</strong></Td>
                        <Td mono>{s.email}</Td>
                        <Td>{s.dept}</Td>
                        <Td>{s.year}</Td>
                        <Td mono>{s.phone}</Td>
                        <Td mono><span style={{ color: 'var(--accent)', fontWeight: 700 }}>{s.rollNo}</span></Td>
                      </tr>
                    ))}
                  />
                </div>
              </Card>
            )}

            {/* Skipped */}
            {result.skipped.length > 0 && (
              <Card style={{ marginBottom: 16 }}>
                <CardTitle>Skipped — Already Exists ({result.skipped.length})</CardTitle>
                {result.skipped.map((s, i) => (
                  <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13, display: 'flex', gap: 10, alignItems: 'center' }}>
                    <span style={{ color: 'var(--muted)' }}>○</span>
                    <span style={{ fontFamily: 'Space Mono,monospace', color: 'var(--muted)', fontSize: 12 }}>{s}</span>
                  </div>
                ))}
              </Card>
            )}

            {/* Errors */}
            {result.errors.length > 0 && (
              <Card>
                <CardTitle>Errors — Fix and Re-upload ({result.errors.length})</CardTitle>
                {result.errors.map((s, i) => (
                  <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13, display: 'flex', gap: 10, alignItems: 'center' }}>
                    <span style={{ color: 'var(--danger)' }}>⚠</span>
                    <span style={{ fontFamily: 'Space Mono,monospace', color: 'var(--danger)', fontSize: 12 }}>{s}</span>
                  </div>
                ))}
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
