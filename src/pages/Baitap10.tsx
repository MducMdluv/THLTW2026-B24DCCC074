import React, { useState, useEffect } from "react";
import {
  Card, Input, Tag, Button, Modal, Form, Select,
  Table, Popconfirm, Pagination, Tabs
} from "antd";
import ReactMarkdown from "react-markdown";

const { Search } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  thumbnail: string;
  tags: string[];
  status: "draft" | "published";
  views: number;
  createdAt: string;
  author: string;
}

export default function Baitap10() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState("");
  const [debounce, setDebounce] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewPost, setViewPost] = useState<Post | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    const t = setTimeout(() => setDebounce(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("posts") || "[]");
    setPosts(data);
  }, []);

  const saveLocal = (data: Post[]) => {
    setPosts(data);
    localStorage.setItem("posts", JSON.stringify(data));
  };

  const filtered = posts.filter(p =>
    (!debounce || p.title.toLowerCase().includes(debounce.toLowerCase())) &&
    (!selectedTag || p.tags.includes(selectedTag))
  );

  const pageSize = 9;
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSubmit = () => {
    form.validateFields().then(values => {
      if (editing) {
        saveLocal(posts.map(p => p.id === editing.id ? { ...editing, ...values } : p));
      } else {
        saveLocal([...posts, {
          ...values,
          id: Date.now(),
          views: 0,
          createdAt: new Date().toLocaleDateString()
        }]);
      }
      setOpen(false);
      setEditing(null);
      form.resetFields();
    });
  };

  const handleDelete = (id: number) => {
    saveLocal(posts.filter(p => p.id !== id));
  };

  const handleView = (post: Post) => {
    const updated = posts.map(p => p.id === post.id ? { ...p, views: p.views + 1 } : p);
    saveLocal(updated);
    setViewPost({ ...post, views: post.views + 1 });
  };

  const columns = [
    { title: "Tiêu đề", dataIndex: "title" },
    { title: "Trạng thái", dataIndex: "status" },
    { title: "Tags", render: (_: any, r: Post) => r.tags.join(", ") },
    { title: "Views", dataIndex: "views" },
    { title: "Ngày", dataIndex: "createdAt" },
    {
      title: "Hành động",
      render: (_: any, r: Post) => (
        <>
          <Button onClick={() => handleView(r)}>Xem</Button>
          <Button onClick={() => {
            setEditing(r);
            form.setFieldsValue(r);
            setOpen(true);
          }}>Sửa</Button>
          <Popconfirm title="Xóa?" onConfirm={() => handleDelete(r.id)}>
            <Button danger>Xóa</Button>
          </Popconfirm>
        </>
      )
    }
  ];

  const allTags = [...new Set(posts.flatMap(p => p.tags))];

  return (
    <div style={{ padding: 20 }}>
      <h2>Blog cá nhân</h2>

      <Tabs defaultActiveKey="1">
        {/* HOME */}
        <TabPane tab="Trang chủ" key="1">
          {!viewPost && (
            <>
              <Search placeholder="Search..." onChange={e => setSearch(e.target.value)} style={{ width: 300 }} />

              <div style={{ margin: "10px 0" }}>
                {allTags.map(tag => (
                  <Tag key={tag} onClick={() => setSelectedTag(tag)}>{tag}</Tag>
                ))}
                <Button onClick={() => setSelectedTag(null)}>Reset</Button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
                {paginated.map(post => (
                  <Card key={post.id} hoverable cover={<img src={post.thumbnail} />}>
                    <h3 onClick={() => handleView(post)}>{post.title}</h3>
                    <p>{post.content.slice(0, 80)}...</p>
                    <p>{post.author} - {post.createdAt}</p>
                    {post.tags.map(t => <Tag key={t}>{t}</Tag>)}
                  </Card>
                ))}
              </div>

              <Pagination current={currentPage} pageSize={pageSize} total={filtered.length}
                onChange={p => setCurrentPage(p)} style={{ marginTop: 20 }} />
            </>
          )}

          {viewPost && (
            <div>
              <Button onClick={() => setViewPost(null)}>Quay lại</Button>
              <h2>{viewPost.title}</h2>
              <p>{viewPost.author} - {viewPost.createdAt} - 👁 {viewPost.views}</p>
              <ReactMarkdown>{viewPost.content}</ReactMarkdown>

              <h3>Bài liên quan</h3>
              {posts.filter(p => p.id !== viewPost.id && p.tags.some(t => viewPost.tags.includes(t)))
                .slice(0, 3)
                .map(p => <div key={p.id} onClick={() => handleView(p)}>{p.title}</div>)}
            </div>
          )}
        </TabPane>

        {/* ABOUT */}
        <TabPane tab="Giới thiệu" key="2">
          <Card>
            <h2>Tác giả</h2>
            <p>Tên: Nguyễn Văn A</p>
            <p>Bio: Sinh viên IT</p>
            <p>Kỹ năng: React, JS</p>
          </Card>
        </TabPane>

        {/* ADMIN */}
        <TabPane tab="Quản lý bài" key="3">
          <Button type="primary" onClick={() => setOpen(true)}>Thêm bài</Button>
          <Table dataSource={posts} columns={columns} rowKey="id" style={{ marginTop: 20 }} />
        </TabPane>
      </Tabs>

      <Modal visible={open} onOk={handleSubmit} onCancel={() => setOpen(false)}>
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Tiêu đề" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="slug" label="Slug"><Input /></Form.Item>
          <Form.Item name="content" label="Nội dung"><Input.TextArea rows={4} /></Form.Item>
          <Form.Item name="thumbnail" label="Ảnh"><Input /></Form.Item>
          <Form.Item name="author" label="Tác giả"><Input /></Form.Item>
          <Form.Item name="tags" label="Tags"><Select mode="tags" /></Form.Item>
          <Form.Item name="status" label="Trạng thái">
            <Select>
              <Option value="draft">Nháp</Option>
              <Option value="published">Đã đăng</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
