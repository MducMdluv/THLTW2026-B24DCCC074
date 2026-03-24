import { useState } from "react";

export default function btap6() {
  // ===== SỔ VĂN BẰNG THEO NĂM =====
  const [soVanBangs, setSoVanBangs] = useState([
    { year: 2026, currentNumber: 0 },
  ]);

  const [currentYear, setCurrentYear] = useState(2026);

  // ===== STATE =====
  const [decisions, setDecisions] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [certs, setCerts] = useState<any[]>([]);
  const [search, setSearch] = useState<any>({});
  const [results, setResults] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});

  // ===== ĐỔI NĂM (MỞ SỔ MỚI) =====
  const changeYear = (year: number) => {
    setCurrentYear(year);

    const exist = soVanBangs.find((s) => s.year === year);

    if (!exist) {
      // tạo sổ mới → reset về 0
      setSoVanBangs([...soVanBangs, { year, currentNumber: 0 }]);
    }
  };

  // ===== ADD DECISION =====
  const addDecision = () => {
    setDecisions([
      ...decisions,
      {
        id: Date.now(),
        soQD: "QD" + (decisions.length + 1),
        ngayBanHanh: new Date().toISOString().slice(0, 10),
        trichYeu: "Đợt tốt nghiệp " + (decisions.length + 1),
        year: currentYear,
      },
    ]);
  };

  // ===== ADD FIELD =====
  const addField = () => {
    const name = prompt("Tên field:");
    const type = prompt("Type (string | number | date)");

    if (!name || !type) return;

    setFields([...fields, { id: Date.now(), name, type }]);
  };

  // ===== ADD CERT =====
  const addCert = () => {
    if (decisions.length === 0) {
      alert("Phải thêm quyết định trước!");
      return;
    }

    const so = soVanBangs.find((s) => s.year === currentYear);
    if (!so) return;

    const newNumber = so.currentNumber + 1;

    // cập nhật sổ
    const updatedSo = soVanBangs.map((s) =>
      s.year === currentYear ? { ...s, currentNumber: newNumber } : s
    );
    setSoVanBangs(updatedSo);

    let extra: any = {};
    fields.forEach((f) => {
      extra[f.name] = prompt(`${f.name} (${f.type})`);
    });

    const newCert = {
      id: Date.now(),
      soVaoSo: newNumber,
      soHieu: "SH" + newNumber,
      msv: "SV" + newNumber,
      hoTen: "Nguyễn Văn A " + newNumber,
      ngaySinh: "2000-01-01",
      decisionId: decisions[0].id,
      year: currentYear,
      extraFields: extra,
    };

    setCerts([...certs, newCert]);
  };

  // ===== SEARCH =====
  const handleSearch = () => {
    const filtered = certs.filter((c) => {
      let count = 0;

      if (search.soHieu && c.soHieu.includes(search.soHieu)) count++;
      if (search.msv && c.msv.includes(search.msv)) count++;
      if (search.hoTen && c.hoTen.includes(search.hoTen)) count++;
      if (search.soVaoSo && c.soVaoSo == search.soVaoSo) count++;
      if (search.ngaySinh && c.ngaySinh == search.ngaySinh) count++;

      return count >= 2;
    });

    setResults(filtered);

    // ===== STATS =====
    let newStats: any = {};
    filtered.forEach((c) => {
      newStats[c.decisionId] = (newStats[c.decisionId] || 0) + 1;
    });

    setStats(newStats);
  };

  return (
    <div className="p-6 space-y-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold">🎓 Quản lý văn bằng</h1>

      {/* ===== CHỌN NĂM ===== */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-bold mb-2">📅 Sổ văn bằng theo năm</h2>

        <input
          type="number"
          className="border p-2 mr-2"
          defaultValue={currentYear}
          onBlur={(e) => changeYear(Number(e.target.value))}
        />

        <div className="mt-2">
          Sổ hiện tại: {currentYear} | Số vào sổ:{" "}
          {
            soVanBangs.find((s) => s.year === currentYear)
              ?.currentNumber
          }
        </div>
      </div>

      {/* ===== DECISION ===== */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-bold mb-2">📜 Quyết định</h2>
        <button className="bg-blue-500 text-white px-3 py-1 rounded" onClick={addDecision}>
          + Thêm
        </button>

        {decisions.map((d) => (
          <div key={d.id}>
            {d.soQD} | {d.ngayBanHanh} | năm {d.year}
          </div>
        ))}
      </div>

      {/* ===== FIELD ===== */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-bold mb-2">⚙️ Field</h2>
        <button className="bg-green-500 text-white px-3 py-1 rounded" onClick={addField}>
          + Thêm
        </button>

        {fields.map((f) => (
          <div key={f.id}>
            {f.name} ({f.type})
          </div>
        ))}
      </div>

      {/* ===== CERT ===== */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-bold mb-2">📘 Văn bằng</h2>
        <button className="bg-purple-500 text-white px-3 py-1 rounded" onClick={addCert}>
          + Thêm
        </button>

        {certs.map((c) => (
          <div key={c.id}>
            {c.soVaoSo} | {c.hoTen} | năm {c.year}
          </div>
        ))}
      </div>

      {/* ===== SEARCH ===== */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-bold mb-2">🔍 Tra cứu</h2>

        <div className="grid grid-cols-2 gap-2 mb-2">
          <input className="border p-2" placeholder="Số hiệu"
            onChange={(e) => setSearch({ ...search, soHieu: e.target.value })} />
          <input className="border p-2" placeholder="MSV"
            onChange={(e) => setSearch({ ...search, msv: e.target.value })} />
          <input className="border p-2" placeholder="Họ tên"
            onChange={(e) => setSearch({ ...search, hoTen: e.target.value })} />
          <input className="border p-2" placeholder="Số vào sổ"
            onChange={(e) => setSearch({ ...search, soVaoSo: e.target.value })} />
          <input className="border p-2" type="date"
            onChange={(e) => setSearch({ ...search, ngaySinh: e.target.value })} />
        </div>

        <button className="bg-red-500 text-white px-4 py-2 rounded" onClick={handleSearch}>
          Tìm kiếm
        </button>

        <div className="mt-4 space-y-2">
          {results.map((c) => {
            const d = decisions.find((x) => x.id === c.decisionId);

            return (
              <div key={c.id} className="border p-3 rounded">
                <div>📄 {c.soHieu}</div>
                <div>👤 {c.hoTen} - {c.msv}</div>
                <div>📅 {c.ngaySinh}</div>
                <div>📘 Số vào sổ: {c.soVaoSo}</div>
                <div>📜 QĐ: {d?.soQD}</div>

                {Object.entries(c.extraFields).map(([k, v]) => (
                  <div key={k}>{k}: {v}</div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== STATS ===== */}
      <div className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-bold mb-2">📊 Thống kê</h2>

        {Object.entries(stats).map(([id, count]) => {
          const d = decisions.find((x) => x.id == id);
          return (
            <div key={id}>
              {d?.soQD}: {count} lượt
            </div>
          );
        })}
      </div>
    </div>
  );
}