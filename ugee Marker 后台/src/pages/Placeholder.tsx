import { Button, Empty } from "antd";
import { Link } from "react-router-dom";
export function Placeholder() {
  return (
    <div className="content-card placeholder">
      <Empty description="本期仅预留页面结构，现有业务待后续接入" />
      <Link to="/admin/models">
        <Button type="primary">返回模型管理</Button>
      </Link>
    </div>
  );
}
