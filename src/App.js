import React from "react";
import { Layout, Typography } from "antd";
import ReportForm from "./components/ReportForm";

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const App = () => (
  <Layout>
    <Header style={{ background: "#1890ff" }}>
      <Title level={3} style={{ color: "#fff", margin: 0 }}>Hospital Report Generator</Title>
    </Header>
    <Content style={{ padding: "2rem", minHeight: "calc(100vh - 130px)" }}>
      <ReportForm />
    </Content>
    <Footer style={{ textAlign: "center" }}>
      ©2025 ABC Hospital — All rights reserved
    </Footer>
  </Layout>
);

export default App;