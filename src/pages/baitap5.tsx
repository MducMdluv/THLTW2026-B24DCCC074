import React, { useEffect, useState } from "react";

// ===== Styles =====
const container = "min-h-screen bg-gray-100 flex flex-col items-center p-6 gap-6";
const grid = "grid md:grid-cols-3 gap-6 w-full max-w-6xl";
const card = "bg-white rounded-2xl shadow-md p-5 flex flex-col gap-3";
const input = "border rounded-lg p-2 w-full mb-3 focus:outline-none focus:ring-2 focus:ring-blue-400";
const btn = "px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600";
const btnGreen = "px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600";
const btnGray = "px-3 py-1 rounded bg-gray-200 hover:bg-gray-300";

// ===== Types =====
type Employee = { id: number; name: string; maxPerDay: number };
type Service = { id: number; name: string; price: number; duration: number };
type Appointment = {
  id: number; customer: string; employeeId: number; serviceId: number;
  date: string; startTime: string; endTime: string;
  status: "pending" | "confirmed" | "done" | "cancel";
};

type Review = { id: number; appointmentId: number; rating: number; comment: string };

export default function baitap5() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    const data = localStorage.getItem("bt5");
    if (data) {
      const d = JSON.parse(data);
      setEmployees(d.employees || []);
      setServices(d.services || []);
      setAppointments(d.appointments || []);
      setReviews(d.reviews || []);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("bt5", JSON.stringify({ employees, services, appointments, reviews }));
  }, [employees, services, appointments, reviews]);

  const [empName, setEmpName] = useState("");
  const [maxPerDay, setMaxPerDay] = useState(5);

  const [serviceName, setServiceName] = useState("");
  const [price, setPrice] = useState(0);
  const [duration, setDuration] = useState(30);

  const [customer, setCustomer] = useState("");
  const [selectedEmp, setSelectedEmp] = useState<number | "">("");
  const [selectedService, setSelectedService] = useState<number | "">("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const calcEnd = (start: string, duration: number) => {
    const [h, m] = start.split(":").map(Number);
    const t = h * 60 + m + duration;
    return `${Math.floor(t / 60)}:${(t % 60).toString().padStart(2, "0")}`;
  };

  const isConflict = (newApp: Appointment) => {
    return appointments.some(a => a.employeeId === newApp.employeeId && a.date === newApp.date && newApp.startTime < a.endTime && newApp.endTime > a.startTime);
  };

  const checkMax = (empId: number, date: string, max: number) => {
    return appointments.filter(a => a.employeeId === empId && a.date === date).length < max;
  };

  const book = () => {
    const emp = employees.find(e => e.id === selectedEmp);
    const ser = services.find(s => s.id === selectedService);
    if (!emp || !ser || !customer || !date || !time) return alert("Thiếu thông tin!");

    const endTime = calcEnd(time, ser.duration);
    const newApp: Appointment = { id: Date.now(), customer, employeeId: emp.id, serviceId: ser.id, date, startTime: time, endTime, status: "pending" };

    if (!checkMax(emp.id, date, emp.maxPerDay)) return alert("Quá số lượng/ngày");
    if (isConflict(newApp)) return alert("Trùng lịch!");

    setAppointments([...appointments, newApp]);
  };

  const updateStatus = (id: number) => {
    setAppointments(apps => apps.map(a => a.id === id ? { ...a, status: a.status === "pending" ? "confirmed" : a.status === "confirmed" ? "done" : a.status } : a));
  };

  const addReview = (id: number) => {
    setReviews([...reviews, { id: Date.now(), appointmentId: id, rating: 5, comment: "Tốt" }]);
  };

  const revenue = () => {
    return appointments.filter(a => a.status === "done").reduce((sum, a) => {
      const s = services.find(x => x.id === a.serviceId);
      return sum + (s?.price || 0);
    }, 0);
  };

  return (
    <div className={container}>
      <h1 className="text-3xl font-bold">Booking System</h1>

      <div className={grid}>
        {/* Employee */}
        <div className={card}>
          <h3 className="font-semibold">Nhân viên</h3>
          <input className={input} placeholder="Tên" value={empName} onChange={e => setEmpName(e.target.value)} />

          <select className={input} value={maxPerDay} onChange={e => setMaxPerDay(Number(e.target.value))}>
            {[1,2,3,4,5,6,7,8].map(n => (
              <option key={n} value={n}>{n} khách/ngày</option>
            ))}
          </select>

          <button className={btn} onClick={() => setEmployees([...employees, { id: Date.now(), name: empName, maxPerDay }])}>Thêm</button>

          {employees.map(e => (
            <div key={e.id} className="text-sm">{e.name} (max: {e.maxPerDay})</div>
          ))}
        </div>

        {/* Service */}
        <div className={card}>
          <h3 className="font-semibold">Dịch vụ</h3>
          <input className={input} placeholder="Tên" value={serviceName} onChange={e => setServiceName(e.target.value)} />

          <select className={input} onChange={e => setPrice(Number(e.target.value))}>
            <option>Chọn giá</option>
            {[50000,100000,150000,200000].map(p => (
              <option key={p} value={p}>{p.toLocaleString()} đ</option>
            ))}
          </select>

          <select className={input} onChange={e => setDuration(Number(e.target.value))}>
            <option>Chọn thời gian</option>
            {[15,30,45,60].map(t => (
              <option key={t} value={t}>{t} phút</option>
            ))}
          </select>

          <button className={btn} onClick={() => setServices([...services, { id: Date.now(), name: serviceName, price, duration }])}>Thêm</button>

          {services.map(s => (
            <div key={s.id} className="text-sm">{s.name} - {s.price.toLocaleString()}đ</div>
          ))}
        </div>

        {/* Booking */}
        <div className={card}>
          <h3 className="font-semibold">Đặt lịch</h3>
          <input className={input} placeholder="Tên khách" value={customer} onChange={e => setCustomer(e.target.value)} />

          <select className={input} onChange={e => setSelectedEmp(Number(e.target.value))}>
            <option>Chọn nhân viên</option>
            {employees.map(e => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>

          <select className={input} onChange={e => setSelectedService(Number(e.target.value))}>
            <option>Chọn dịch vụ</option>
            {services.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <input className={input} type="date" onChange={e => setDate(e.target.value)} />
          <input className={input} type="time" onChange={e => setTime(e.target.value)} />

          <button className={btnGreen} onClick={book}>Đặt lịch</button>
        </div>
      </div>

      {/* Appointment list */}
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-md p-5">
        <h3 className="font-semibold mb-3">Danh sách lịch</h3>
        {appointments.map(a => (
          <div key={a.id} className="flex justify-between items-center border-b py-2">
            <div>
              {a.customer} | {a.date} {a.startTime} | {a.status}
            </div>
            <div className="flex gap-2">
              <button className={btnGray} onClick={() => updateStatus(a.id)}>Next</button>
              {a.status === "done" && (
                <button className={btn} onClick={() => addReview(a.id)}>⭐</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="bg-white rounded-2xl shadow-md p-5">
        <h3 className="font-semibold">Doanh thu</h3>
        <div className="text-xl font-bold text-green-600">{revenue().toLocaleString()} đ</div>
      </div>
    </div>
  );
}
