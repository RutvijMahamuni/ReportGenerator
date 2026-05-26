import { useState, useRef, useEffect } from "react";

// ─── Palette & shared styles ───────────────────────────────────────────────
const C = {
  black: "#0a0a0a",
  red: "#e8192c",
  redDark: "#b5101e",
  gray: "#1e1e1e",
  grayMid: "#3a3a3a",
  grayLight: "#f4f4f4",
  grayBorder: "#d1d1d1",
  white: "#ffffff",
};

const inputCls =
  "w-full bg-white border border-gray-300 rounded-none px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 placeholder-gray-400 transition-colors";
const labelCls =
  "block text-xs font-semibold tracking-widest text-gray-500 uppercase mb-1";
const sectionHeadCls =
  "flex items-center gap-3 mb-6 pb-3 border-b-2 border-red-600";

// ─── Step indicator ────────────────────────────────────────────────────────
function StepBadge({ n, active, done }) {
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: "50%",
        background: done ? C.red : active ? C.black : "#ccc",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 13,
        fontWeight: 700,
        flexShrink: 0,
        transition: "background 0.3s",
      }}
    >
      {done ? "✓" : n}
    </div>
  );
}

// ─── Section wrapper ───────────────────────────────────────────────────────
function FormSection({ title, step, currentStep, children }) {
  const isActive = step === currentStep;
  const isDone = step < currentStep;
  if (step > currentStep) return null;
  return (
    <div
      style={{
        background: "#fff",
        border: `1.5px solid ${isActive ? C.red : C.grayBorder}`,
        marginBottom: 24,
        transition: "border-color 0.3s",
        boxShadow: isActive
          ? "0 4px 24px rgba(232,25,44,0.08)"
          : "0 1px 4px rgba(0,0,0,0.06)",
      }}
    >
      <div
        style={{
          background: isActive ? C.black : C.grayMid,
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <StepBadge n={step} active={isActive} done={isDone} />
        <span
          style={{
            color: "#fff",
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: 17,
            letterSpacing: "0.08em",
            fontWeight: 700,
            textTransform: "uppercase",
          }}
        >
          {title}
        </span>
        {isDone && (
          <span
            style={{
              marginLeft: "auto",
              color: C.red,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            ✓ COMPLETE
          </span>
        )}
      </div>
      {isActive && <div style={{ padding: "28px 28px 20px" }}>{children}</div>}
    </div>
  );
}

// ─── Red button ────────────────────────────────────────────────────────────
function RedBtn({ children, onClick, type = "button", disabled }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? "#ccc" : C.red,
        color: "#fff",
        border: "none",
        padding: "11px 28px",
        fontFamily: "'Barlow Condensed', sans-serif",
        fontSize: 14,
        fontWeight: 700,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "background 0.2s",
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.target.style.background = C.redDark;
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.target.style.background = C.red;
      }}
    >
      {children}
    </button>
  );
}

function OutlineBtn({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "transparent",
        color: C.red,
        border: `2px solid ${C.red}`,
        padding: "9px 22px",
        fontFamily: "'Barlow Condensed', sans-serif",
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

// ─── Default state factories ───────────────────────────────────────────────
const defaultModule = () => ({
  id: Date.now() + Math.random(),
  moduleName: "",
  date: "",
  attendance: "Present",
  assessment: "",
  mockTech: "",
  mockSoft: "",
  project: "",
});

const defaultMonth = () => ({
  id: Date.now() + Math.random(),
  monthYear: "",
  attendancePct: "",
});

const initState = () => ({
  batchName: "",
  studentName: "",
  batchStartDate: "",
  currentModule: "",
  completedModules: "",
  modules: [defaultModule()],
  months: [defaultMonth()],
  remarks: "",
});

// ─── PDF Report Component ──────────────────────────────────────────────────
function ReportPDF({ data }) {
  const {
    batchName,
    studentName,
    batchStartDate,
    currentModule,
    completedModules,
    modules,
    months,
    remarks,
  } = data;

  const totalAssessment = modules.reduce(
    (s, m) => s + (parseFloat(m.assessment) || 0),
    0,
  );
  const totalMockTech = modules.reduce(
    (s, m) => s + (parseFloat(m.mockTech) || 0),
    0,
  );
  const totalMockSoft = modules.reduce(
    (s, m) => s + (parseFloat(m.mockSoft) || 0),
    0,
  );
  const totalProject = modules.reduce(
    (s, m) => s + (parseFloat(m.project) || 0),
    0,
  );
  const maxTotal = modules.length * 100;
  const grandTotal =
    totalAssessment + totalMockTech + totalMockSoft + totalProject;
  const overallPct =
    maxTotal > 0 ? ((grandTotal / maxTotal) * 100).toFixed(1) : "N/A";

  const avgAttendance =
    months.length > 0
      ? (
          months.reduce((s, m) => s + (parseFloat(m.attendancePct) || 0), 0) /
          months.length
        ).toFixed(1)
      : "N/A";

  return (
    <div
      id="pdf-report"
      style={{
        fontFamily: "'Barlow', 'Arial', sans-serif",
        background: "#fff",
        width: "210mm",
        minHeight: "297mm",
        margin: "0 auto",
        color: C.black,
        fontSize: 11,
      }}
    >
      {/* ── Header ── */}
      <div style={{ display: "flex", background: C.black, minHeight: 100 }}>
        <div
          style={{
            flex: "0 0 200px",
            background: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "18px 20px",
          }}
        >
          <img
            src="Speedup_Logo.jpg"
            alt="Speedup Infotech"
            style={{ maxWidth: 160, maxHeight: 70, objectFit: "contain" }}
          />
        </div>
        <div
          style={{
            flex: 1,
            padding: "20px 28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              color: C.red,
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            Student Performance Report
          </div>
          <div
            style={{
              color: "#fff",
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.04em",
              marginBottom: 8,
            }}
          >
            {studentName || "—"}
          </div>
          <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
            {[
              ["Batch", batchName],
              ["Start Date", batchStartDate],
              ["Current Module", currentModule],
              ["Completed Modules", completedModules],
            ].map(([k, v]) => (
              <div key={k}>
                <div
                  style={{
                    color: "#888",
                    fontSize: 9,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                  }}
                >
                  {k}
                </div>
                <div
                  style={{
                    color: "#fff",
                    fontSize: 11,
                    fontWeight: 600,
                    marginTop: 2,
                  }}
                >
                  {v || "—"}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ width: 6, background: C.red }} />
      </div>

      {/* ── Summary bar ── */}
      <div
        style={{
          background: C.red,
          display: "flex",
          padding: "10px 28px",
          gap: 40,
        }}
      >
        {[
          ["Overall Score", `${overallPct}%`],
          ["Avg Attendance", `${avgAttendance}%`],
          ["Modules Tracked", modules.length],
        ].map(([k, v]) => (
          <div key={k} style={{ color: "#fff" }}>
            <div
              style={{
                fontSize: 9,
                letterSpacing: "0.15em",
                opacity: 0.8,
                textTransform: "uppercase",
              }}
            >
              {k}
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.1 }}>
              {v}
            </div>
          </div>
        ))}
      </div>

      <div style={{ padding: "28px 28px 0" }}>
        {/* ── Module Performance ── */}
        <SectionHead>Module Performance Tracker</SectionHead>
        <div style={{ pageBreakInside: "avoid" }}>
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}
          >
            <thead>
              <tr style={{ background: C.black, color: "#fff" }}>
                {[
                  "Module",
                  "Date",
                  "Att.",
                  "Assessment\n(/25)",
                  "Mock Tech\n(/25)",
                  "Mock Soft\n(/25)",
                  "Project",
                  "Total",
                ].map((h, i) => (
                  <th
                    key={i}
                    style={{
                      padding: "8px 10px",
                      textAlign: i === 0 ? "left" : "center",
                      fontWeight: 700,
                      fontSize: 9,
                      letterSpacing: "0.05em",
                      whiteSpace: "pre-line",
                      borderRight: "1px solid #333",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modules.map((m, i) => {
                const rowTotal =
                  (parseFloat(m.assessment) || 0) +
                  (parseFloat(m.mockTech) || 0) +
                  (parseFloat(m.mockSoft) || 0) +
                  (parseFloat(m.project) || 0);
                return (
                  <tr
                    key={m.id}
                    style={{ background: i % 2 === 0 ? "#fff" : "#f7f7f7" }}
                  >
                    <td
                      style={{
                        padding: "7px 10px",
                        fontWeight: 600,
                        borderBottom: "1px solid #eee",
                        borderRight: "1px solid #e5e5e5",
                      }}
                    >
                      {m.moduleName || "—"}
                    </td>
                    <td
                      style={{
                        padding: "7px 10px",
                        textAlign: "center",
                        borderBottom: "1px solid #eee",
                        borderRight: "1px solid #e5e5e5",
                        color: "#555",
                      }}
                    >
                      {m.date || "—"}
                    </td>
                    <td
                      style={{
                        padding: "7px 10px",
                        textAlign: "center",
                        borderBottom: "1px solid #eee",
                        borderRight: "1px solid #e5e5e5",
                      }}
                    >
                      <span
                        style={{
                          background:
                            m.attendance === "Present" ? "#e8f5e9" : "#ffebee",
                          color:
                            m.attendance === "Present" ? "#2e7d32" : "#c62828",
                          padding: "2px 7px",
                          borderRadius: 2,
                          fontSize: 9,
                          fontWeight: 700,
                        }}
                      >
                        {m.attendance === "Present" ? "P" : "A"}
                      </span>
                    </td>
                    {[m.assessment, m.mockTech, m.mockSoft, m.project].map(
                      (v, ci) => (
                        <td
                          key={ci}
                          style={{
                            padding: "7px 10px",
                            textAlign: "center",
                            borderBottom: "1px solid #eee",
                            borderRight: "1px solid #e5e5e5",
                            fontWeight: 600,
                          }}
                        >
                          {v || "0"}
                        </td>
                      ),
                    )}
                    <td
                      style={{
                        padding: "7px 10px",
                        textAlign: "center",
                        borderBottom: "1px solid #eee",
                        fontWeight: 800,
                        color: C.red,
                      }}
                    >
                      {rowTotal}
                    </td>
                  </tr>
                );
              })}
              <tr style={{ background: C.black, color: "#fff" }}>
                <td
                  colSpan={3}
                  style={{ padding: "8px 10px", fontWeight: 700, fontSize: 10 }}
                >
                  TOTALS
                </td>
                {[
                  totalAssessment,
                  totalMockTech,
                  totalMockSoft,
                  totalProject,
                ].map((v, i) => (
                  <td
                    key={i}
                    style={{
                      padding: "8px 10px",
                      textAlign: "center",
                      fontWeight: 800,
                      fontSize: 11,
                    }}
                  >
                    {v}
                  </td>
                ))}
                <td
                  style={{
                    padding: "8px 10px",
                    textAlign: "center",
                    fontWeight: 800,
                    fontSize: 12,
                    color: C.red,
                  }}
                >
                  {grandTotal}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ── Attendance ── */}
        <SectionHead style={{ marginTop: 28 }}>
          Monthly Attendance Summary
        </SectionHead>
        <div style={{ pageBreakInside: "avoid" }}>
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}
          >
            <thead>
              <tr style={{ background: C.black, color: "#fff" }}>
                <th
                  style={{
                    padding: "8px 14px",
                    textAlign: "left",
                    fontWeight: 700,
                    fontSize: 9,
                    letterSpacing: "0.05em",
                  }}
                >
                  Month / Year
                </th>
                <th
                  style={{
                    padding: "8px 14px",
                    textAlign: "center",
                    fontWeight: 700,
                    fontSize: 9,
                    letterSpacing: "0.05em",
                  }}
                >
                  Attendance %
                </th>
                <th
                  style={{
                    padding: "8px 14px",
                    textAlign: "center",
                    fontWeight: 700,
                    fontSize: 9,
                    letterSpacing: "0.05em",
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    padding: "8px 14px",
                    textAlign: "left",
                    fontWeight: 700,
                    fontSize: 9,
                    letterSpacing: "0.05em",
                  }}
                >
                  Visual
                </th>
              </tr>
            </thead>
            <tbody>
              {months.map((m, i) => {
                const pct = parseFloat(m.attendancePct) || 0;
                const color =
                  pct >= 75 ? "#2e7d32" : pct >= 50 ? "#e65100" : "#c62828";
                const bg =
                  pct >= 75 ? "#e8f5e9" : pct >= 50 ? "#fff3e0" : "#ffebee";
                return (
                  <tr
                    key={m.id}
                    style={{ background: i % 2 === 0 ? "#fff" : "#f7f7f7" }}
                  >
                    <td
                      style={{
                        padding: "7px 14px",
                        fontWeight: 600,
                        borderBottom: "1px solid #eee",
                      }}
                    >
                      {m.monthYear || "—"}
                    </td>
                    <td
                      style={{
                        padding: "7px 14px",
                        textAlign: "center",
                        borderBottom: "1px solid #eee",
                        fontWeight: 800,
                        fontSize: 13,
                      }}
                    >
                      {pct}%
                    </td>
                    <td
                      style={{
                        padding: "7px 14px",
                        textAlign: "center",
                        borderBottom: "1px solid #eee",
                      }}
                    >
                      <span
                        style={{
                          background: bg,
                          color,
                          padding: "2px 10px",
                          borderRadius: 2,
                          fontSize: 9,
                          fontWeight: 700,
                        }}
                      >
                        {pct >= 75 ? "GOOD" : pct >= 50 ? "AVERAGE" : "LOW"}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "7px 14px",
                        borderBottom: "1px solid #eee",
                      }}
                    >
                      <div
                        style={{
                          background: "#e5e5e5",
                          height: 8,
                          borderRadius: 4,
                          overflow: "hidden",
                          width: "100%",
                        }}
                      >
                        <div
                          style={{
                            background: color,
                            height: "100%",
                            width: `${pct}%`,
                            borderRadius: 4,
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* ── Remarks ── */}
        <div
          style={{ marginTop: 28, marginBottom: 32, pageBreakInside: "avoid" }}
        >
          <SectionHead>Instructor Remarks</SectionHead>
          <div
            style={{
              borderLeft: `4px solid ${C.red}`,
              background: "#f8f8f8",
              padding: "18px 22px",
              fontSize: 11,
              lineHeight: 1.7,
              color: "#333",
              fontStyle: "italic",
            }}
          >
            {remarks || "No remarks provided."}
          </div>
        </div>

        {/* ── Footer ── */}
        <div
          style={{
            borderTop: `2px solid ${C.black}`,
            paddingTop: 12,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <span style={{ fontSize: 9, color: "#888", letterSpacing: "0.1em" }}>
            SPEEDUP INFOTECH — CONFIDENTIAL STUDENT REPORT
          </span>
          <span style={{ fontSize: 9, color: "#888" }}>
            Generated:{" "}
            {new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </div>
    </div>
  );
}

function SectionHead({ children, style }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 0,
        marginBottom: 10,
        ...style,
      }}
    >
      <div
        style={{ width: 4, height: 22, background: C.red, marginRight: 10 }}
      />
      <span
        style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          color: C.black,
        }}
      >
        {children}
      </span>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState(initState());
  const [showReport, setShowReport] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const reportRef = useRef(null);

  // Load Google Fonts + html2pdf
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=Barlow:wght@400;500;600;700&display=swap";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    document.head.appendChild(script);
  }, []);

  const set = (field, val) => setData((d) => ({ ...d, [field]: val }));

  const updateModule = (id, field, val) =>
    setData((d) => ({
      ...d,
      modules: d.modules.map((m) => (m.id === id ? { ...m, [field]: val } : m)),
    }));

  const addModule = () =>
    setData((d) => ({ ...d, modules: [...d.modules, defaultModule()] }));
  const removeModule = (id) =>
    setData((d) => ({ ...d, modules: d.modules.filter((m) => m.id !== id) }));

  const updateMonth = (id, field, val) =>
    setData((d) => ({
      ...d,
      months: d.months.map((m) => (m.id === id ? { ...m, [field]: val } : m)),
    }));
  const addMonth = () =>
    setData((d) => ({ ...d, months: [...d.months, defaultMonth()] }));
  const removeMonth = (id) =>
    setData((d) => ({ ...d, months: d.months.filter((m) => m.id !== id) }));

  const downloadPDF = async () => {
    const el = document.getElementById("pdf-report");
    if (!el || !window.html2pdf) return;
    setPdfLoading(true);
    const opt = {
      margin: [0, 0, 0, 0],
      filename: `${data.studentName || "Student"}_Report.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: { mode: ["avoid-all", "css"] },
    };
    await window.html2pdf().set(opt).from(el).save();
    setPdfLoading(false);
  };

  const reset = () => {
    setData(initState());
    setStep(1);
    setShowReport(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f0f0f0",
        fontFamily: "'Barlow', sans-serif",
      }}
    >
      {/* App Header */}
      <div
        style={{
          background: C.black,
          borderBottom: `3px solid ${C.red}`,
          padding: "0 0 0 0",
        }}
      >
        <div
          style={{
            maxWidth: 900,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 32px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: "16px 0",
            }}
          >
            <div
              style={{
                background: "#fff",
                padding: "10px 16px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <img
                src="Speedup_Logo.jpg"
                alt="Speedup Infotech"
                style={{ height: 40, objectFit: "contain" }}
              />
            </div>
            <div>
              <div
                style={{
                  color: C.red,
                  fontSize: 10,
                  letterSpacing: "0.25em",
                  fontWeight: 700,
                }}
              >
                SPEEDUP INFOTECH
              </div>
              <div
                style={{
                  color: "#fff",
                  fontSize: 17,
                  fontWeight: 800,
                  fontFamily: "'Barlow Condensed', sans-serif",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Student Training Report Generator
              </div>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div
              style={{ color: "#888", fontSize: 10, letterSpacing: "0.12em" }}
            >
              STEP
            </div>
            <div
              style={{
                color: C.red,
                fontSize: 28,
                fontWeight: 800,
                fontFamily: "'Barlow Condensed', sans-serif",
                lineHeight: 1,
              }}
            >
              {showReport ? "✓" : `${step}/5`}
            </div>
          </div>
        </div>
      </div>

      {!showReport ? (
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px" }}>
          {/* STEP 1 — Batch Info */}
          <FormSection title="Batch Information" step={1} currentStep={step}>
            <div style={{ maxWidth: 400 }}>
              <label style={labelStyle}>Batch Name</label>
              <input
                className={inputCls}
                style={inputStyle}
                placeholder="e.g. Java Full Stack — June 2025"
                value={data.batchName}
                onChange={(e) => set("batchName", e.target.value)}
              />
            </div>
            <div style={{ marginTop: 20 }}>
              <RedBtn
                onClick={() => {
                  if (data.batchName.trim()) setStep(2);
                }}
              >
                Proceed →
              </RedBtn>
            </div>
          </FormSection>

          {/* STEP 2 — Student Profile */}
          <FormSection title="Student Core Profile" step={2} currentStep={step}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 16,
              }}
            >
              <div>
                <label style={labelStyle}>Student Name</label>
                <input
                  style={inputStyle}
                  placeholder="Full name"
                  value={data.studentName}
                  onChange={(e) => set("studentName", e.target.value)}
                />
              </div>
              <div>
                <label style={labelStyle}>Batch Start Date</label>
                <input
                  type="date"
                  style={inputStyle}
                  value={data.batchStartDate}
                  onChange={(e) => set("batchStartDate", e.target.value)}
                />
              </div>
              <div>
                <label style={labelStyle}>Current Module</label>
                <input
                  style={inputStyle}
                  placeholder="e.g. Spring Boot"
                  value={data.currentModule}
                  onChange={(e) => set("currentModule", e.target.value)}
                />
              </div>
              <div>
                <label style={labelStyle}>Completed Modules</label>
                <input
                  style={inputStyle}
                  placeholder="e.g. Java, SQL, HTML/CSS"
                  value={data.completedModules}
                  onChange={(e) => set("completedModules", e.target.value)}
                />
              </div>
            </div>
            <RedBtn
              onClick={() => {
                if (data.studentName.trim()) setStep(3);
              }}
            >
              Proceed →
            </RedBtn>
          </FormSection>

          {/* STEP 3 — Module Performance */}
          <FormSection
            title="Module Performance Tracker"
            step={3}
            currentStep={step}
          >
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 12,
                }}
              >
                <thead>
                  <tr style={{ background: C.black, color: "#fff" }}>
                    {[
                      "Module Name",
                      "Date",
                      "Attendance",
                      "Assessment\n(/25)",
                      "Mock Tech\n(/25)",
                      "Mock Soft\n(/25)",
                      "Project Marks",
                      "",
                    ].map((h, i) => (
                      <th
                        key={i}
                        style={{
                          padding: "9px 10px",
                          textAlign: "left",
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.05em",
                          whiteSpace: "pre-line",
                          borderRight: "1px solid #333",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.modules.map((m, i) => (
                    <tr
                      key={m.id}
                      style={{
                        background: i % 2 === 0 ? "#fff" : "#fafafa",
                        borderBottom: "1px solid #eee",
                      }}
                    >
                      <td style={{ padding: "8px 6px" }}>
                        <input
                          style={{ ...inputStyle, minWidth: 130 }}
                          placeholder="Module name"
                          value={m.moduleName}
                          onChange={(e) =>
                            updateModule(m.id, "moduleName", e.target.value)
                          }
                        />
                      </td>
                      <td style={{ padding: "8px 6px" }}>
                        <input
                          type="date"
                          style={{ ...inputStyle, minWidth: 120 }}
                          value={m.date}
                          onChange={(e) =>
                            updateModule(m.id, "date", e.target.value)
                          }
                        />
                      </td>
                      <td style={{ padding: "8px 6px" }}>
                        <select
                          style={{ ...inputStyle, minWidth: 100 }}
                          value={m.attendance}
                          onChange={(e) =>
                            updateModule(m.id, "attendance", e.target.value)
                          }
                        >
                          <option>Present</option>
                          <option>Absent</option>
                        </select>
                      </td>
                      {[
                        ["assessment", "25"],
                        ["mockTech", "25"],
                        ["mockSoft", "25"],
                        ["project", "25"],
                      ].map(([f, max]) => (
                        <td key={f} style={{ padding: "8px 6px" }}>
                          <input
                            type="number"
                            min="0"
                            max={max}
                            style={{ ...inputStyle, width: 70 }}
                            placeholder="0"
                            value={m[f]}
                            onChange={(e) =>
                              updateModule(m.id, f, e.target.value)
                            }
                          />
                        </td>
                      ))}
                      <td style={{ padding: "8px 6px" }}>
                        {data.modules.length > 1 && (
                          <button
                            onClick={() => removeModule(m.id)}
                            style={{
                              background: "none",
                              border: "1px solid #ccc",
                              color: "#999",
                              width: 28,
                              height: 28,
                              cursor: "pointer",
                              fontSize: 14,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            ×
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: 14, display: "flex", gap: 12 }}>
              <OutlineBtn onClick={addModule}>+ Add Module</OutlineBtn>
              <RedBtn onClick={() => setStep(4)}>Proceed →</RedBtn>
            </div>
          </FormSection>

          {/* STEP 4 — Monthly Attendance */}
          <FormSection
            title="Monthly Attendance Tracker"
            step={4}
            currentStep={step}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {data.months.map((m, i) => (
                <div
                  key={m.id}
                  style={{
                    display: "flex",
                    gap: 12,
                    alignItems: "flex-end",
                    padding: "12px 14px",
                    background: i % 2 === 0 ? "#fafafa" : "#fff",
                    border: "1px solid #eee",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Month & Year</label>
                    <input
                      type="month"
                      style={inputStyle}
                      value={m.monthYear}
                      onChange={(e) =>
                        updateMonth(m.id, "monthYear", e.target.value)
                      }
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Attendance % (0-100)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      style={inputStyle}
                      placeholder="e.g. 85"
                      value={m.attendancePct}
                      onChange={(e) =>
                        updateMonth(m.id, "attendancePct", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    {data.months.length > 1 && (
                      <button
                        onClick={() => removeMonth(m.id)}
                        style={{
                          background: "none",
                          border: "1px solid #ccc",
                          color: "#999",
                          width: 32,
                          height: 32,
                          cursor: "pointer",
                          fontSize: 16,
                        }}
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14, display: "flex", gap: 12 }}>
              <OutlineBtn onClick={addMonth}>+ Add Month</OutlineBtn>
              <RedBtn onClick={() => setStep(5)}>Proceed →</RedBtn>
            </div>
          </FormSection>

          {/* STEP 5 — Remarks */}
          <FormSection title="Instructor Remarks" step={5} currentStep={step}>
            <label style={labelStyle}>
              Performance Overview & Qualitative Feedback
            </label>
            <textarea
              rows={6}
              style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }}
              placeholder="Enter detailed remarks about the student's performance, attitude, strengths, areas for improvement, and overall progress..."
              value={data.remarks}
              onChange={(e) => set("remarks", e.target.value)}
            />
            <div style={{ marginTop: 16 }}>
              <RedBtn onClick={() => setShowReport(true)}>
                Generate Report Preview →
              </RedBtn>
            </div>
          </FormSection>
        </div>
      ) : (
        /* ── Report Preview ── */
        <div style={{ padding: "28px 16px", maxWidth: 900, margin: "0 auto" }}>
          {/* Action bar */}
          <div
            style={{
              display: "flex",
              gap: 14,
              marginBottom: 24,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div style={{ width: 4, height: 24, background: C.red }} />
              <span
                style={{
                  fontFamily: "'Barlow Condensed', sans-serif",
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                Report Preview — {data.studentName}
              </span>
            </div>
            <RedBtn onClick={downloadPDF} disabled={pdfLoading}>
              {pdfLoading ? "Generating PDF…" : "⬇ Download PDF"}
            </RedBtn>
            <OutlineBtn onClick={reset}>↺ Reset / Next Student</OutlineBtn>
          </div>

          {/* The actual report */}
          <div
            ref={reportRef}
            style={{
              boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
              background: "#fff",
            }}
          >
            <ReportPDF data={data} />
          </div>
        </div>
      )}
    </div>
  );
}

// Shared input style (used in table rows + forms)
const inputStyle = {
  width: "100%",
  background: "#fff",
  border: "1.5px solid #d1d1d1",
  borderRadius: 0,
  padding: "8px 10px",
  fontSize: 12,
  color: "#111",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "'Barlow', sans-serif",
  transition: "border-color 0.2s",
};

const labelStyle = {
  display: "block",
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: "0.12em",
  color: "#777",
  textTransform: "uppercase",
  marginBottom: 5,
};
