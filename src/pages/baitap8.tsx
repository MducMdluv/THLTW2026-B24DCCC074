import React, { useState } from "react";
import {
  Card,
  Button,
  Row,
  Col,
  Select,
  List,
  Alert,
  Tabs,
  Form,
  Input,
  Upload,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { PieChart, Pie, Tooltip } from "recharts";

const { TabPane } = Tabs;

/* ================= DATA ================= */
const initialData = [
  {
    id: 1,
    name: "Đà Nẵng",
    type: "biển",
    price: 3000000,
    rating: 4.5,
    image: "https://via.placeholder.com/300",
    foodCost: 500000,
    hotelCost: 1000000,
    transportCost: 800000,
    duration: 2,
  },
  {
    id: 2,
    name: "Đà Lạt",
    type: "núi",
    price: 2500000,
    rating: 4.7,
    image: "https://via.placeholder.com/300",
    foodCost: 400000,
    hotelCost: 900000,
    transportCost: 700000,
    duration: 3,
  },
];

export default function BaiTap8() {
  const [destinations, setDestinations] = useState(initialData);
  const [itinerary, setItinerary] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [typeFilter, setTypeFilter] = useState("");
  const [sort, setSort] = useState("");
  const [form] = Form.useForm();
  const [imageUrl, setImageUrl] = useState("");

  /* ================= FILTER ================= */
  const filtered = destinations
    .filter((d) => !typeFilter || d.type === typeFilter)
    .sort((a, b) => {
      if (sort === "price") return a.price - b.price;
      if (sort === "rating") return b.rating - a.rating;
      return 0;
    });

  /* ================= PLAN ================= */
  const addToPlan = (item: any) => {
    setItinerary([...itinerary, item]);

    setHistory([
      ...history,
      {
        date: new Date(),
        location: item.name,
        money: item.price,
      },
    ]);
  };

  const remove = (index: number) => {
    setItinerary(itinerary.filter((_, i) => i !== index));
  };

  const totalDays = itinerary.reduce((s, i) => s + i.duration, 0);
  const totalTravelTime = itinerary.reduce(
    (s, i) => s + i.transportCost / 100000,
    0
  );

  /* ================= BUDGET ================= */
  const total = itinerary.reduce(
    (acc, item) => ({
      food: acc.food + item.foodCost,
      hotel: acc.hotel + item.hotelCost,
      transport: acc.transport + item.transportCost,
    }),
    { food: 0, hotel: 0, transport: 0 }
  );

  const totalMoney = total.food + total.hotel + total.transport;
  const budgetLimit = 5000000;
  const percent = ((totalMoney / budgetLimit) * 100).toFixed(1);

  const chartData = [
    { name: "Ăn uống", value: total.food },
    { name: "Lưu trú", value: total.hotel },
    { name: "Di chuyển", value: total.transport },
  ];

  /* ================= ADMIN ================= */
  const onFinish = (values: any) => {
    setDestinations([
      ...destinations,
      {
        ...values,
        id: Date.now(),
        rating: 4,
        image: imageUrl || "https://via.placeholder.com/300",
      },
    ]);
    form.resetFields();
    setImageUrl("");
  };

  const deleteItem = (id: number) => {
    setDestinations(destinations.filter((i) => i.id !== id));
  };

  /* ================= STATS ================= */
  const statsByMonth = history.reduce((acc: any, item) => {
    const month = new Date(item.date).getMonth() + 1;
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});

  const statsData = Object.keys(statsByMonth).map((m) => ({
    name: `Tháng ${m}`,
    value: statsByMonth[m],
  }));

  const popular = history.reduce((acc: any, item) => {
    acc[item.location] = (acc[item.location] || 0) + 1;
    return acc;
  }, {});

  /* ================= UI ================= */
  return (
    <div style={{ padding: 20 }}>
      <Tabs defaultActiveKey="1">
        {/* ================= HOME ================= */}
        <TabPane tab="Trang chủ" key="1">
          <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
            <Col>
              <Select
                placeholder="Filter loại"
                style={{ width: 150 }}
                onChange={(v) => setTypeFilter(v)}
                allowClear
                options={[
                  { value: "biển", label: "Biển" },
                  { value: "núi", label: "Núi" },
                  { value: "thành phố", label: "Thành phố" },
                ]}
              />
            </Col>

            <Col>
              <Select
                placeholder="Sort"
                style={{ width: 150 }}
                onChange={(v) => setSort(v)}
                options={[
                  { value: "price", label: "Giá" },
                  { value: "rating", label: "Rating" },
                ]}
              />
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            {filtered.map((item) => (
              <Col xs={24} sm={12} md={8} lg={6} key={item.id}>
                <Card
                  hoverable
                  cover={<img src={item.image} />}
                  actions={[
                    <Button onClick={() => addToPlan(item)}>Thêm</Button>,
                  ]}
                >
                  <Card.Meta
                    title={item.name}
                    description={`⭐ ${item.rating} - ${item.price}đ`}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </TabPane>

        {/* ================= PLANNER ================= */}
        <TabPane tab="Lịch trình" key="2">
          <h3>Tổng số ngày: {totalDays}</h3>
          <h3>Thời gian di chuyển: {totalTravelTime.toFixed(1)} giờ</h3>

          <List
            bordered
            dataSource={itinerary}
            renderItem={(item, index) => (
              <List.Item
                actions={[
                  <Button danger onClick={() => remove(index)}>
                    Xóa
                  </Button>,
                ]}
              >
                Ngày {index + 1}: {item.name} ({item.duration} ngày)
              </List.Item>
            )}
          />
        </TabPane>

        {/* ================= BUDGET ================= */}
        <TabPane tab="Ngân sách" key="3">
          <h3>Tổng tiền: {totalMoney} đ</h3>
          <h3>Đã dùng: {percent}% ngân sách</h3>

          <Alert
            type={totalMoney > budgetLimit ? "error" : "success"}
            message={
              totalMoney > budgetLimit
                ? "⚠️ Vượt ngân sách!"
                : "✅ Trong ngân sách"
            }
          />

          <PieChart width={300} height={300}>
            <Pie data={chartData} dataKey="value" label />
            <Tooltip />
          </PieChart>
        </TabPane>

        {/* ================= ADMIN ================= */}
        <TabPane tab="Admin" key="4">
          <Form form={form} onFinish={onFinish} layout="vertical">
            <Form.Item name="name" label="Tên địa điểm" rules={[{ required: true }]}>
              <Input />
            </Form.Item>

            <Form.Item name="type" label="Loại">
              <Select
                options={[
                  { value: "biển" },
                  { value: "núi" },
                  { value: "thành phố" },
                ]}
              />
            </Form.Item>

            <Form.Item name="price" label="Giá">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="foodCost" label="Ăn uống">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="hotelCost" label="Lưu trú">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="transportCost" label="Di chuyển">
              <Input type="number" />
            </Form.Item>

            <Form.Item name="duration" label="Số ngày">
              <Input type="number" />
            </Form.Item>

            <Upload
              listType="picture-card"
              showUploadList={false}
              beforeUpload={(file) => {
                const reader = new FileReader();
                reader.onload = (e: any) => {
                  setImageUrl(e.target.result);
                };
                reader.readAsDataURL(file);
                return false;
              }}
            >
              {imageUrl ? (
                <img src={imageUrl} style={{ width: "100%" }} />
              ) : (
                <PlusOutlined />
              )}
            </Upload>

            <Button type="primary" htmlType="submit">
              Thêm địa điểm
            </Button>
          </Form>

          <List
            style={{ marginTop: 20 }}
            bordered
            dataSource={destinations}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button danger onClick={() => deleteItem(item.id)}>
                    Xóa
                  </Button>,
                ]}
              >
                {item.name} - {item.type}
              </List.Item>
            )}
          />

          {/* ===== STATS ===== */}
          <h3 style={{ marginTop: 30 }}>Thống kê theo tháng</h3>
          <PieChart width={300} height={300}>
            <Pie data={statsData} dataKey="value" label />
            <Tooltip />
          </PieChart>

          <h3>Địa điểm phổ biến:</h3>
          {Object.entries(popular).map(([name, count]) => (
            <p key={name}>
              {name}: {count as number} lần
            </p>
          ))}
        </TabPane>
      </Tabs>
    </div>
  );
}