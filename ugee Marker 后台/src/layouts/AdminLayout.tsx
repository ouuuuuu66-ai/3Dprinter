import {
  AppstoreOutlined,
  FileImageOutlined,
  FolderOutlined,
  TagsOutlined,
  SettingOutlined,
  GlobalOutlined,
  ExperimentOutlined,
  BellOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Avatar, Badge, Button, Menu, Space, Tag } from "antd";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
export function AdminLayout() {
  const location = useLocation(),
    navigate = useNavigate();
  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <Link to="/admin/models" className="brand">
          <span className="brand-icon">u</span>
          <span>
            UG 管理平台<small>ugee maker community</small>
          </span>
        </Link>
        <div className="nav-caption">工作空间</div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => navigate(key)}
          items={[
            {
              key: "/admin/overview",
              icon: <AppstoreOutlined />,
              label: "工作台",
            },
            {
              type: "group",
              label: "内容管理",
              children: [
                {
                  key: "/admin/models",
                  icon: <FileImageOutlined />,
                  label: "模型管理",
                },
                {
                  key: "/admin/categories",
                  icon: <FolderOutlined />,
                  label: "分类管理",
                },
                {
                  key: "/admin/tags",
                  icon: <TagsOutlined />,
                  label: "标签管理",
                },
              ],
            },
            {
              key: "/admin/settings",
              icon: <SettingOutlined />,
              label: "系统设置",
            },
          ]}
        />
        <div className="sidebar-footer">
          <Link to="/demo">
            <ExperimentOutlined /> 演示配置
          </Link>
          <span>基础交互原型 · T1</span>
        </div>
      </aside>
      <div className="admin-body">
        <header className="admin-header">
          <span>
            社区管理 <span className="breadcrumb-slash">/</span>{" "}
            {location.pathname === "/admin/models" ? "模型管理" : "页面预留"}
          </span>
          <Space size={22}>
            <Link to="/web/models">
              <GlobalOutlined /> 社区 Web 端
            </Link>
            <Badge dot>
              <BellOutlined />
            </Badge>
            <Space>
              <Avatar size={30} icon={<UserOutlined />} />
              <span>演示管理员</span>
              <Tag>原型</Tag>
            </Space>
          </Space>
        </header>
        <main className="admin-main">
          <Outlet />
        </main>
        <footer className="admin-footer">
          ugee maker · 多语言适配与优化 / 基础框架 v0.1
        </footer>
      </div>
    </div>
  );
}
