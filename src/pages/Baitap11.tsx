import React, { useEffect, useState } from "react";
import {
  Layout, Menu, Card, Row, Col, Table, Button,
  Modal, Form, Input, InputNumber, Select,
  DatePicker, Tag, Progress, Timeline
} from "antd";
import dayjs from "dayjs";
import weekOfYear from "dayjs/plugin/weekOfYear";
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip
} from "recharts";

dayjs.extend(weekOfYear);

const { Header, Content } = Layout;
const { RangePicker } = DatePicker;

type Workout = {
  id: number;
  date: string;
  type: string;
  duration: number;
  calories: number;
  status: "done" | "miss";
};

type Health = {
  id: number;
  date: string;
  weight: number;
  height: number;
  heart: number;
  sleep: number;
};

type Goal = {
  id: number;
  name: string;
  target: number;
  current: number;
};

export default function BaiTap11() {
  const [tab, setTab] = useState("dashboard");

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [health, setHealth] = useState<Health[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  const [open, setOpen] = useState<"workout"|"health"|"goal"|false>(false);
  const [editing, setEditing] = useState<Workout | null>(null);
  const [form] = Form.useForm();

  const [search, setSearch] = useState("");
  const [range, setRange] = useState<any>(null);

  useEffect(() => {
    setWorkouts(JSON.parse(localStorage.getItem("workouts") || "[]"));
    setHealth(JSON.parse(localStorage.getItem("health") || "[]"));
    setGoals(JSON.parse(localStorage.getItem("goals") || "[]"));
  }, []);

  useEffect(() => {
    localStorage.setItem("workouts", JSON.stringify(workouts));
  }, [workouts]);

  const saveWorkout = (v: any) => {
    if (editing) {
      setWorkouts(workouts.map(w =>
        w.id === editing.id ? { ...w, ...v, date: v.date.format("YYYY-MM-DD") } : w
      ));
      setEditing(null);
    } else {
      setWorkouts([...workouts, {
        id: Date.now(),
        ...v,
        date: v.date.format("YYYY-MM-DD")
      }]);
    }
    setOpen(false);
    form.resetFields();
  };

  const deleteWorkout = (id: number) => {
    setWorkouts(workouts.filter(w => w.id !== id));
  };

  const filtered = workouts.filter(w => {
    const match = w.type.toLowerCase().includes(search.toLowerCase());
    const matchDate = !range ||
      (dayjs(w.date).isAfter(range[0]) && dayjs(w.date).isBefore(range[1]));
    return match && matchDate;
  });

  const addHealth = (v: any) => {
    setHealth([...health, {
      id: Date.now(),
      ...v,
      date: v.date.format("YYYY-MM-DD")
    }]);
    setOpen(false);
  };

  const bmi = (w: number, h: number) => {
    const b = w / ((h / 100) ** 2);
    if (b < 18.5) return <Tag color="blue">Under</Tag>;
    if (b < 25) return <Tag color="green">Normal</Tag>;
    if (b < 30) return <Tag color="gold">Over</Tag>;
    return <Tag color="red">Obese</Tag>;
  };

  const addGoal = (v: any) => {
    setGoals([...goals, { id: Date.now(), ...v }]);
    setOpen(false);
  };

  const updateGoal = (id: number) => {
    const val = prompt("Update progress:");
    if (!val) return;
    setGoals(goals.map(g =>
      g.id === id ? { ...g, current: Number(val) } : g
    ));
  };

  const totalCalories = workouts.reduce((a, b) => a + b.calories, 0);

  const streak = () => {
    const sorted = [...workouts].filter(w => w.status === "done")
      .sort((a, b) => dayjs(b.date).diff(dayjs(a.date)));

    let s = 0, prev: any = null;
    for (let w of sorted) {
      if (!prev) { s++; prev = w; }
      else {
        const d = dayjs(prev.date).diff(dayjs(w.date), "day");
        if (d === 1) { s++; prev = w; } else break;
      }
    }
    return s;
  };

  const weeklyData = Object.values(
    workouts.reduce((acc: any, w) => {
      const week = dayjs(w.date).week();
      acc[week] = acc[week] || { week, count: 0 };
      acc[week].count++;
      return acc;
    }, {})
  );

  const recent = [...workouts].slice(-5);
  return (
    <Layout>
      <Header>
        <Menu
          theme="dark"
          mode="horizontal"
          onClick={(e) => setTab(e.key)}
          items={[
            { key: "dashboard", label: "Dashboard" },
            { key: "workout", label: "Workouts" },
            { key: "health", label: "Health" },
            { key: "goal", label: "Goals" },
          ]}
        />
      </Header>

      <Content style={{ padding: 20 }}>

{tab === "dashboard" && (
<>
<h2>Dashboard</h2>

<Row gutter={16}>
<Col span={6}><Card title="Workouts">{workouts.length}</Card></Col>
<Col span={6}><Card title="Calories">{totalCalories}</Card></Col>
<Col span={6}><Card title="Streak">{streak()} days</Card></Col>
<Col span={6}><Card title="Goals">{goals.length}</Card></Col>
</Row>

<Row gutter={16} style={{ marginTop: 20 }}>
<Col span={12}>
<BarChart width={400} height={250} data={weeklyData}>
<XAxis dataKey="week" /><YAxis /><Tooltip />
<Bar dataKey="count" />
</BarChart>
</Col>

<Col span={12}>
<Timeline>
{recent.map(r => (
<Timeline.Item key={r.id}>
{r.date} - {r.type}
</Timeline.Item>
))}
</Timeline>
</Col>
</Row>
</>
)}

{tab === "workout" && (
<>
<h2>Workout</h2>

<Input
placeholder="Search..."
onChange={e => setSearch(e.target.value)}
style={{ width: 200, marginRight: 10 }}
/>

<RangePicker onChange={setRange} />

<Button onClick={() => setOpen("workout")}>Add</Button>

<Table
dataSource={filtered}
rowKey="id"
columns={[
{ title: "Date", dataIndex: "date" },
{ title: "Type", dataIndex: "type" },
{ title: "Duration", dataIndex: "duration" },
{ title: "Calories", dataIndex: "calories" },
{
title: "Status",
render: (_: any, r: Workout) => (
<Tag color={r.status === "done" ? "green" : "red"}>
{r.status === "done" ? "Done" : "Miss"}
</Tag>
)
},
{
title: "Action",
render: (_: any, r: Workout) => (
<>
<Button onClick={() => {
setEditing(r);
form.setFieldsValue({ ...r, date: dayjs(r.date) });
setOpen("workout");
}}>Edit</Button>

<Button danger onClick={() => deleteWorkout(r.id)}>Delete</Button>
</>
)
}
]}
/>
</>
)}

{tab === "health" && (
<>
<h2>Health</h2>

<Button onClick={() => setOpen("health")}>Add</Button>

<Table
dataSource={health}
rowKey="id"
columns={[
{ title: "Date", dataIndex: "date" },
{ title: "Weight", dataIndex: "weight" },
{ title: "Height", dataIndex: "height" },
{ title: "BMI", render: (_: any, r: Health) => bmi(r.weight, r.height) },
{ title: "Heart", dataIndex: "heart" },
{ title: "Sleep", dataIndex: "sleep" },
]}
/>
</>
)}

{tab === "goal" && (
<>
<h2>Goals</h2>

<Button onClick={() => setOpen("goal")}>Add</Button>

<Row gutter={16}>
{goals.map(g => (
<Col span={6} key={g.id}>
<Card title={g.name}>
<p>{g.current}/{g.target}</p>
<Progress percent={(g.current / g.target) * 100} />

<Button onClick={() => updateGoal(g.id)}>Update</Button>
</Card>
</Col>
))}
</Row>
</>
)}

<Modal visible={open === "workout"} onCancel={() => setOpen(false)} onOk={() => form.submit()}>
<Form form={form} onFinish={saveWorkout}>
<Form.Item name="date"><DatePicker /></Form.Item>
<Form.Item name="type"><Select options={[{ value: "Cardio" }, { value: "Gym" }]} /></Form.Item>
<Form.Item name="duration"><InputNumber /></Form.Item>
<Form.Item name="calories"><InputNumber /></Form.Item>
<Form.Item name="status"><Select options={[{ value: "done" }, { value: "miss" }]} /></Form.Item>
</Form>
</Modal>

<Modal visible={open === "health"} onCancel={() => setOpen(false)} onOk={() => form.submit()}>
<Form form={form} onFinish={addHealth}>
<Form.Item name="date"><DatePicker /></Form.Item>
<Form.Item name="weight"><InputNumber /></Form.Item>
<Form.Item name="height"><InputNumber /></Form.Item>
<Form.Item name="heart"><InputNumber /></Form.Item>
<Form.Item name="sleep"><InputNumber /></Form.Item>
</Form>
</Modal>

<Modal visible={open === "goal"} onCancel={() => setOpen(false)} onOk={() => form.submit()}>
<Form form={form} onFinish={addGoal}>
<Form.Item name="name"><Input /></Form.Item>
<Form.Item name="target"><InputNumber /></Form.Item>
<Form.Item name="current"><InputNumber /></Form.Item>
</Form>
</Modal>

      </Content>
    </Layout>
  );
}