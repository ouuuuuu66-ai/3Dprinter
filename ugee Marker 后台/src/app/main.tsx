import { FeedbackBridge } from "../components/feedback";
import React from "react";
import ReactDOM from "react-dom/client";
import { ConfigProvider, App as AntApp } from "antd";
import zhCN from "antd/locale/zh_CN";
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminLayout } from "../layouts/AdminLayout";
import { ModelManagement } from "../pages/ModelManagement";
import { Placeholder } from "../pages/Placeholder";
import { WebModels } from "../pages/WebModels";
import { DemoSettings } from "../pages/DemoSettings";
import { startTaskRunner } from "../services/taskRunner";
import "../styles/global.css";
const Router = import.meta.env.PROD ? HashRouter : BrowserRouter;
startTaskRunner();
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: "#3066e8",
          borderRadius: 6,
          fontFamily: 'Inter, "Microsoft YaHei", sans-serif',
          fontSize: 13,
          colorBgLayout: "#f5f7fa",
        },
      }}
    >
      <AntApp>
        <FeedbackBridge />
        <Router>
          <Routes>
            <Route path="/" element={<Navigate to="/admin/models" replace />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="models" replace />} />
              <Route path="models" element={<ModelManagement />} />
              <Route path="*" element={<Placeholder />} />
            </Route>
            <Route path="/web/models" element={<WebModels />} />
            <Route path="/web/models/:id" element={<WebModels />} />
            <Route path="/web/search" element={<WebModels />} />
            <Route path="/web/profile" element={<WebModels />} />
            <Route path="/demo" element={<DemoSettings />} />
            <Route path="*" element={<Navigate to="/admin/models" replace />} />
          </Routes>
        </Router>
      </AntApp>
    </ConfigProvider>
  </React.StrictMode>,
);

