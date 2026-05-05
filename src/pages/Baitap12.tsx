import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Table,
  Input,
  Select,
  Form,
  DatePicker,
  Button,
  Tabs,
  Tag,
  Space,
} from 'antd';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

import dayjs from 'dayjs';

const { TabPane } = Tabs;

interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string;
  priority: string;
  status: string;
  tags: string[];
}

const KEY = 'tasks';

export default function Baitap12() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem(KEY) || '[]');
    setTasks(data);
  }, []);

  const save = (data: Task[]) => {
    setTasks(data);
    localStorage.setItem(KEY, JSON.stringify(data));
  };

  // ================= DASHBOARD =================
  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'done').length;
  const overdue = tasks.filter(
    t => new Date(t.deadline) < new Date() && t.status !== 'done'
  ).length;

  // ================= FORM =================
  const onFinish = (values: any) => {
    let newTasks = [...tasks];

    if (editingId) {
      newTasks = newTasks.map(t =>
        t.id === editingId
          ? {
              ...t,
              ...values,
              deadline: values.deadline.format('YYYY-MM-DD'),
            }
          : t
      );
      setEditingId(null);
    } else {
      newTasks.push({
        id: crypto.randomUUID(),
        ...values,
        deadline: values.deadline.format('YYYY-MM-DD'),
        status: 'todo',
      });
    }

    save(newTasks);
    form.resetFields();
  };

  // ================= DRAG DROP =================
  const onDragEnd = (result: any) => {
    if (!result.destination) return;

    const { source, destination } = result;

    const sourceTasks = tasks.filter(t => t.status === source.droppableId);
    const destTasks = tasks.filter(t => t.status === destination.droppableId);

    const movedTask = sourceTasks[source.index];

    // remove khỏi source
    sourceTasks.splice(source.index, 1);

    // add vào destination
    movedTask.status = destination.droppableId;
    destTasks.splice(destination.index, 0, movedTask);

    // merge lại
    const newTasks = tasks.map(t => {
      if (t.status === source.droppableId) {
        return sourceTasks.shift() || t;
      }
      if (t.status === destination.droppableId) {
        return destTasks.shift() || t;
      }
      return t;
    });

    save([...newTasks]);
  };

  // ================= FILTER =================
  const filtered = tasks
    .filter(t => t.title.toLowerCase().includes(search.toLowerCase()))
    .filter(t => (statusFilter ? t.status === statusFilter : true));

  const getPriorityColor = (p: string) => {
    if (p === 'Cao') return 'red';
    if (p === 'Trung bình') return 'orange';
    return 'green';
  };

  const columns = {
    todo: 'Cần làm',
    inprogress: 'Đang làm',
    done: 'Hoàn thành',
  };

  return (
    <Tabs defaultActiveKey="1">
      {/* DASHBOARD */}
      <TabPane tab="Dashboard" key="1">
        <Row gutter={16}>
          <Col span={8}>
            <Card title="Tổng task">{total}</Card>
          </Col>
          <Col span={8}>
            <Card title="Hoàn thành">{done}</Card>
          </Col>
          <Col span={8}>
            <Card title="Quá hạn">{overdue}</Card>
          </Col>
        </Row>
      </TabPane>

      {/* KANBAN */}
      <TabPane tab="Kanban" key="2">
        <DragDropContext onDragEnd={onDragEnd}>
          <div style={{ display: 'flex', gap: 20 }}>
            {Object.entries(columns).map(([key, title]) => (
              <Droppable droppableId={key} key={key}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    style={{ width: 300 }}
                  >
                    <h3>{title}</h3>
                    {tasks
                      .filter(t => t.status === key)
                      .map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                        >
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                padding: 10,
                                marginBottom: 10,
                                background: '#fff',
                                border: '1px solid #ddd',
                                borderLeft: `5px solid ${getPriorityColor(task.priority)}`,
                                ...provided.draggableProps.style,
                              }}
                            >
                              <b>{task.title}</b>
                              <div>{task.deadline}</div>
                              <div>{task.priority}</div>
                              <div>
                                {task.tags?.map((t, i) => (
                                  <Tag key={i}>{t}</Tag>
                                ))}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      </TabPane>

      {/* TABLE */}
      <TabPane tab="Danh sách" key="3">
        <Input
          placeholder="Search..."
          onChange={e => setSearch(e.target.value)}
        />

        <Select
          style={{ width: 200, margin: '10px 0' }}
          onChange={setStatusFilter}
          allowClear
        >
          <Select.Option value="todo">Cần làm</Select.Option>
          <Select.Option value="inprogress">Đang làm</Select.Option>
          <Select.Option value="done">Hoàn thành</Select.Option>
        </Select>

        <Table
          dataSource={filtered}
          rowKey="id"
          columns={[
            { title: 'Tên', dataIndex: 'title' },
            {
              title: 'Deadline',
              dataIndex: 'deadline',
              sorter: (a, b) =>
                new Date(a.deadline).getTime() -
                new Date(b.deadline).getTime(),
            },
            {
              title: 'Priority',
              dataIndex: 'priority',
              render: (p: string) => (
                <Tag color={getPriorityColor(p)}>{p}</Tag>
              ),
            },
            {
              title: 'Tag',
              dataIndex: 'tags',
              render: (tags: string[]) =>
                tags?.map((t, i) => <Tag key={i}>{t}</Tag>),
            },
            { title: 'Status', dataIndex: 'status' },
            {
              title: 'Action',
              render: (_, record: Task) => (
                <Space>
                  <Button
                    onClick={() => {
                      form.setFieldsValue({
                        ...record,
                        deadline: dayjs(record.deadline),
                      });
                      setEditingId(record.id);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    danger
                    onClick={() => {
                      const newTasks = tasks.filter(
                        t => t.id !== record.id
                      );
                      save(newTasks);
                    }}
                  >
                    Delete
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </TabPane>

      {/* FORM */}
      <TabPane tab="Thêm / Sửa task" key="4">
        <Form form={form} onFinish={onFinish} layout="vertical">
          <Form.Item
            name="title"
            label="Tên task"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea />
          </Form.Item>

          <Form.Item
            name="deadline"
            label="Deadline"
            rules={[{ required: true }]}
          >
            <DatePicker
              disabledDate={current =>
                current && current < dayjs().startOf('day')
              }
            />
          </Form.Item>

          <Form.Item name="priority" label="Ưu tiên">
            <Select>
              <Select.Option value="Cao">Cao</Select.Option>
              <Select.Option value="Trung bình">
                Trung bình
              </Select.Option>
              <Select.Option value="Thấp">Thấp</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="tags" label="Tag">
            <Select mode="tags" />
          </Form.Item>

          <Button type="primary" htmlType="submit">
            {editingId ? 'Cập nhật' : 'Thêm task'}
          </Button>
        </Form>
      </TabPane>
    </Tabs>
  );
}