import React, { useEffect, useState } from "react";
import {
  Table,
  Input,
  Select,
  Button,
  Form,
  InputNumber,
  Modal,
  message,
  Tag,
} from "antd";

const { Option } = Select;

interface Course {
  id: number;
  name: string;
  teacher: string;
  students: number;
  status: string;
  description: string;
}

export default function BaiTap9() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [list, setList] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [teacher, setTeacher] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Course | null>(null);

  const [form] = Form.useForm();

  const teachers = ["Nguyễn Văn A", "Trần Thị B", "Lê Văn C"];

  // lọc dữ liệu
  useEffect(() => {
    let arr = [...courses];

    if (search) {
      arr = arr.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (teacher) {
      arr = arr.filter((item) => item.teacher === teacher);
    }

    if (status) {
      arr = arr.filter((item) => item.status === status);
    }

    setList(arr);
  }, [courses, search, teacher, status]);

  // thêm hoặc sửa
  const onFinish = (values: any) => {
    const check = courses.find(
      (c) => c.name === values.name && c.id !== editing?.id
    );

    if (check) {
      message.error("Tên khóa học bị trùng!");
      return;
    }

    if (editing) {
      const newData = courses.map((c) =>
        c.id === editing.id ? { ...c, ...values } : c
      );
      setCourses(newData);
      setEditing(null);
    } else {
      const newCourse: Course = {
        id: Date.now(),
        ...values,
      };
      setCourses([...courses, newCourse]);
    }

    form.resetFields();
  };

  // xóa
  const handleDelete = (course: Course) => {
    if (course.students > 0) {
      message.error("Không thể xóa vì đã có học viên!");
      return;
    }

    Modal.confirm({
      title: "Bạn có chắc muốn xóa không?",
      onOk: () => {
        setCourses(courses.filter((c) => c.id !== course.id));
      },
    });
  };

  // sort
  const handleSort = () => {
    const sorted = [...list].sort((a, b) => b.students - a.students);
    setList(sorted);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Quản lý khóa học</h2>

      {/* FORM */}
      <Form form={form} onFinish={onFinish} layout="vertical">
        <Form.Item name="name" label="Tên khóa học" rules={[{ required: true }]}>
          <Input maxLength={100} />
        </Form.Item>

        <Form.Item name="teacher" label="Giảng viên" rules={[{ required: true }]}>
          <Select>
            {teachers.map((t) => (
              <Option key={t} value={t}>
                {t}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="students" label="Số học viên" rules={[{ required: true }]}>
          <InputNumber min={0} style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item name="description" label="Mô tả">
          <Input.TextArea />
        </Form.Item>

        <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
          <Select>
            <Option value="OPEN">Đang mở</Option>
            <Option value="CLOSED">Đã kết thúc</Option>
            <Option value="PAUSED">Tạm dừng</Option>
          </Select>
        </Form.Item>

        <Button type="primary" htmlType="submit">
          {editing ? "Cập nhật" : "Thêm"}
        </Button>
      </Form>

      <hr />

      {/* SEARCH + FILTER */}
      <Input
        placeholder="Tìm kiếm"
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: 200, marginRight: 10 }}
      />

      <Select
        placeholder="Giảng viên"
        style={{ width: 150, marginRight: 10 }}
        onChange={(value) => setTeacher(value)}
        allowClear
      >
        {teachers.map((t) => (
          <Option key={t} value={t}>
            {t}
          </Option>
        ))}
      </Select>

      <Select
        placeholder="Trạng thái"
        style={{ width: 150, marginRight: 10 }}
        onChange={(value) => setStatus(value)}
        allowClear
      >
        <Option value="OPEN">Đang mở</Option>
        <Option value="CLOSED">Đã kết thúc</Option>
        <Option value="PAUSED">Tạm dừng</Option>
      </Select>

      <Button onClick={handleSort}>Sort</Button>

      <hr />

      {/* TABLE */}
      <Table dataSource={list} rowKey="id">
        <Table.Column title="ID" dataIndex="id" />
        <Table.Column title="Tên" dataIndex="name" />
        <Table.Column title="Giảng viên" dataIndex="teacher" />
        <Table.Column title="Học viên" dataIndex="students" />

        {/* STATUS */}
        <Table.Column
          title="Trạng thái"
          render={(_, record: Course) => {
            let color = "";
            let text = "";

            if (record.status === "OPEN") {
              color = "green";
              text = "Đang mở";
            } else if (record.status === "CLOSED") {
              color = "red";
              text = "Đã kết thúc";
            } else {
              color = "orange";
              text = "Tạm dừng";
            }

            return <Tag color={color}>{text}</Tag>;
          }}
        />

        <Table.Column
          title="Hành động"
          render={(_, record: Course) => (
            <>
              <Button
                onClick={() => {
                  setEditing(record);
                  form.setFieldsValue(record);
                }}
                style={{ marginRight: 10 }}
              >
                Sửa
              </Button>

              <Button danger onClick={() => handleDelete(record)}>
                Xóa
              </Button>
            </>
          )}
        />
      </Table>
    </div>
  );
}

