import React, { useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Input,
  Select,
  Tabs,
  Form,
  Row,
  Col,
  Card,
} from 'antd';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const { TabPane } = Tabs;

type Club = {
  id: number;
  name: string;
  president: string;
  date: string;
  desc: string;
  active: boolean;
};

type App = {
  id: number;
  name: string;
  email: string;
  phone: string;
  gender: string;
  address: string;
  skill: string;
  reason: string;
  clubId: number;
  status: string;
  note?: string;
};

const BaiTap7 = () => {
  const [form] = Form.useForm();

  const [clubs, setClubs] = useState<Club[]>(
    JSON.parse(localStorage.getItem('clubs') || '[]')
  );

  const [apps, setApps] = useState<App[]>(
    JSON.parse(localStorage.getItem('apps') || '[]')
  );

  const [history, setHistory] = useState<any[]>(
    JSON.parse(localStorage.getItem('history') || '[]')
  );

  const [open, setOpen] = useState(false);
  const [type, setType] = useState<'club' | 'app'>('club');
  const [editing, setEditing] = useState<any>(null);
  const [selected, setSelected] = useState<App[]>([]);
  const [search, setSearch] = useState('');

  const saveClubs = (d: Club[]) => {
    setClubs(d);
    localStorage.setItem('clubs', JSON.stringify(d));
  };

  const saveApps = (d: App[]) => {
    setApps(d);
    localStorage.setItem('apps', JSON.stringify(d));
  };

  const saveHistory = (id: number, action: string, note = '') => {
    const h = [
      ...history,
      {
        id: Date.now(),
        appId: id,
        action,
        note,
        time: new Date().toLocaleString(),
      },
    ];
    setHistory(h);
    localStorage.setItem('history', JSON.stringify(h));
  };

  const handleOk = () => {
    form.validateFields().then((v) => {
      if (type === 'club') {
        let data = [...clubs];
        if (editing) {
          data = data.map((c) =>
            c.id === editing.id ? { ...c, ...v } : c
          );
        } else {
          data.push({ id: Date.now(), ...v });
        }
        saveClubs(data);
      } else {
        let data = [...apps];
        if (editing) {
          data = data.map((a) =>
            a.id === editing.id ? { ...a, ...v } : a
          );
        } else {
          data.push({
            id: Date.now(),
            status: 'Pending',
            ...v,
          });
        }
        saveApps(data);
      }
      setOpen(false);
      setEditing(null);
      form.resetFields();
    });
  };

  const clubColumns = [
    {
      title: 'Tên',
      dataIndex: 'name',
      sorter: (a: Club, b: Club) =>
        a.name.localeCompare(b.name),
    },
    { title: 'Chủ nhiệm', dataIndex: 'president' },
    { title: 'Ngày TL', dataIndex: 'date' },
    {
      title: 'Hoạt động',
      render: (_: any, r: Club) => (r.active ? 'Có' : 'Không'),
    },
    {
      title: 'Thao tác',
      render: (_: any, r: Club) => (
        <>
          <Button onClick={() => editClub(r)}>Sửa</Button>
          <Button danger onClick={() => delClub(r.id)}>Xóa</Button>
          <Button onClick={() => viewMembers(r.id)}>Member</Button>
        </>
      ),
    },
  ];

  const editClub = (r: Club) => {
    setType('club');
    setEditing(r);
    setOpen(true);
    form.setFieldsValue(r);
  };

  const delClub = (id: number) => {
    saveClubs(clubs.filter((c) => c.id !== id));
  };

  const viewMembers = (clubId: number) => {
    const m = apps.filter(
      (a) => a.clubId === clubId && a.status === 'Approved'
    );
    Modal.info({
      title: 'Members',
      content: m.map((x) => <div key={x.id}>{x.name}</div>),
    });
  };

  const filteredClubs = clubs.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const approveMany = () => {
    const d = apps.map((a) =>
      selected.find((s) => s.id === a.id)
        ? { ...a, status: 'Approved' }
        : a
    );
    saveApps(d);
  };

  const rejectMany = () => {
    let note = '';
    Modal.confirm({
      title: 'Nhập lý do',
      content: <Input onChange={(e) => (note = e.target.value)} />,
      onOk: () => {
        const d = apps.map((a) =>
          selected.find((s) => s.id === a.id)
            ? { ...a, status: 'Rejected', note }
            : a
        );
        saveApps(d);
      },
    });
  };

  const appColumns = [
    { title: 'Tên', dataIndex: 'name' },
    { title: 'Email', dataIndex: 'email' },
    { title: 'SĐT', dataIndex: 'phone' },
    {
      title: 'CLB',
      render: (_: any, r: App) =>
        clubs.find((c) => c.id === r.clubId)?.name,
    },
    { title: 'Trạng thái', dataIndex: 'status' },
  ];

  // ===== MEMBER =====
  const members = apps.filter((a) => a.status === 'Approved');

  const changeClub = () => {
    let newClub = 0;
    Modal.confirm({
      title: `Chuyển ${selected.length} member`,
      content: (
        <Select onChange={(v) => (newClub = v)} style={{ width: '100%' }}>
          {clubs.map((c) => (
            <Select.Option key={c.id} value={c.id}>
              {c.name}
            </Select.Option>
          ))}
        </Select>
      ),
      onOk: () => {
        const d = apps.map((a) =>
          selected.find((s) => s.id === a.id)
            ? { ...a, clubId: newClub }
            : a
        );
        saveApps(d);
      },
    });
  };

  const stats = {
    club: clubs.length,
    pending: apps.filter((a) => a.status === 'Pending').length,
    approved: apps.filter((a) => a.status === 'Approved').length,
    rejected: apps.filter((a) => a.status === 'Rejected').length,
  };

  const chartData = clubs.map((c) => ({
    name: c.name,
    Pending: apps.filter(
      (a) => a.clubId === c.id && a.status === 'Pending'
    ).length,
    Approved: apps.filter(
      (a) => a.clubId === c.id && a.status === 'Approved'
    ).length,
    Rejected: apps.filter(
      (a) => a.clubId === c.id && a.status === 'Rejected'
    ).length,
  }));

  return (
    <>
      <Tabs>
        {/* CLB */}
        <TabPane tab="CLB" key="1">
          <Input
            placeholder="Search"
            onChange={(e) => setSearch(e.target.value)}
          />

          <Button onClick={() => { setType('club'); setOpen(true); }}>
            Thêm CLB
          </Button>

          <Table rowKey="id" columns={clubColumns} dataSource={filteredClubs} />
        </TabPane>

        {/* APP */}
        <TabPane tab="Đơn" key="2">
          <Button onClick={() => { setType('app'); setOpen(true); }}>
            Thêm đơn
          </Button>

          <Button onClick={approveMany}>Duyệt nhiều</Button>
          <Button danger onClick={rejectMany}>Từ chối nhiều</Button>

          <Table
            rowKey="id"
            columns={appColumns}
            dataSource={apps}
            rowSelection={{
              onChange: (_, rows) => setSelected(rows),
            }}
          />
        </TabPane>

        {/* MEMBER */}
        <TabPane tab="Member" key="3">
          <Button onClick={changeClub}>Chuyển CLB</Button>

          <Table
            rowKey="id"
            columns={appColumns}
            dataSource={members}
            rowSelection={{
              onChange: (_, rows) => setSelected(rows),
            }}
          />
        </TabPane>

        {/* STATS */}
        <TabPane tab="Stats" key="4">
          <Row gutter={16}>
            <Col span={6}><Card>CLB: {stats.club}</Card></Col>
            <Col span={6}><Card>Pending: {stats.pending}</Card></Col>
            <Col span={6}><Card>Approved: {stats.approved}</Card></Col>
            <Col span={6}><Card>Rejected: {stats.rejected}</Card></Col>
          </Row>

          <BarChart width={600} height={300} data={chartData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="Pending" />
            <Bar dataKey="Approved" />
            <Bar dataKey="Rejected" />
          </BarChart>
        </TabPane>

        {/* HISTORY */}
        <TabPane tab="History" key="5">
          <Table
            rowKey="id"
            dataSource={history}
            columns={[
              { title: 'Action', dataIndex: 'action' },
              { title: 'Note', dataIndex: 'note' },
              { title: 'Time', dataIndex: 'time' },
            ]}
          />
        </TabPane>
      </Tabs>

      {/* MODAL */}
      <Modal visible={open} onOk={handleOk} onCancel={() => setOpen(false)}>
        <Form form={form}>
          <Form.Item name="name" label="Tên"><Input /></Form.Item>

          {type === 'club' && (
            <>
              <Form.Item name="president" label="Chủ nhiệm"><Input /></Form.Item>
              <Form.Item name="date" label="Ngày TL"><Input /></Form.Item>
              <Form.Item name="desc" label="Mô tả"><Input /></Form.Item>
              <Form.Item name="active" label="Hoạt động">
                <Select>
                  <Select.Option value={true}>Có</Select.Option>
                  <Select.Option value={false}>Không</Select.Option>
                </Select>
              </Form.Item>
            </>
          )}

          {type === 'app' && (
            <>
              <Form.Item name="email" label="Email"><Input /></Form.Item>
              <Form.Item name="phone" label="SĐT"><Input /></Form.Item>
              <Form.Item name="gender" label="Giới tính"><Input /></Form.Item>
              <Form.Item name="address" label="Địa chỉ"><Input /></Form.Item>
              <Form.Item name="skill" label="Sở trường"><Input /></Form.Item>
              <Form.Item name="reason" label="Lý do"><Input /></Form.Item>

              <Form.Item name="clubId" label="CLB">
                <Select>
                  {clubs.map((c) => (
                    <Select.Option key={c.id} value={c.id}>
                      {c.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </>
  );
};

export default BaiTap7;