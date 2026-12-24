import { useState } from "react";
import { Alert, Button, Card, Empty, Input, Select, Space, Tag } from "antd";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { usePrototype } from "../stores/usePrototype";
import { readModel, readTaxonomy } from "../utils/language";
import { categories, tags } from "../mocks/data";
export function WebModels() {
  const s = usePrototype(),
    location = useLocation(),
    navigate = useNavigate(),
    { id } = useParams(),
    [query, setQuery] = useState("");
  const params = new URLSearchParams(location.search),
    request = params.get("lang") || "",
    search = params.get("q") || "";
  const visible = s.models.filter((m) => m.review === "已通过" && m.published),
    model = visible.find((m) => m.id === id);
  const personal = location.pathname.includes("/profile"),
    searching = location.pathname.includes("/search");
  const read = (m: (typeof s.models)[number]) =>
    readModel(m, request, s.languages, s.demo.emptyEnglish);
  const filtered = visible.filter(
    (m) =>
      (!personal || m.designer === "ugee maker") &&
      (!searching ||
        read(m).name.value.toLowerCase().includes(search.toLowerCase())),
  );
  return (
    <div className="web-shell">
      <header className="web-header">
        <Link to={`/web/models?lang=${request}`} className="web-brand">
          ugee <strong>maker</strong>
        </Link>
        <Space size={24}>
          <Link to={`/web/models?lang=${request}`}>模型库</Link>
          <Link to={`/web/profile?lang=${request}`}>个人中心</Link>
          <Link to="/admin/models">UG 管理后台</Link>
        </Space>
      </header>
      <main className="web-main">
        <div className="request-panel">
          <Space wrap>
            <Tag color="blue">Web 调用演示</Tag>
            <span>请求语种</span>
            <Select
              aria-label="Web请求语种"
              value={request}
              style={{ width: 215 }}
              options={[
                { value: "", label: "无请求语种（默认英文）" },
                ...s.languages.map((l) => ({
                  value: l.locale,
                  label: `${l.name} · ${l.enabled && l.adapted ? "可用" : "未启用/未适配"}`,
                })),
                { value: "unknown", label: "未知语种" },
              ]}
              onChange={(value) => {
                const next = new URLSearchParams(location.search);
                next.set("lang", value);
                navigate(`${location.pathname}?${next}`);
              }}
            />
          </Space>
          <span className="muted">仅展示已通过审核且已上架模型</span>
        </div>
        {id ? (
          model ? (
            <>
              <Button onClick={() => navigate(`/web/models?lang=${request}`)}>
                返回模型库
              </Button>
              <div className="web-detail">
                <div className="web-detail-image">
                  <img src={model.thumbnail} />
                </div>
                <div>
                  <Tag>{model.id}</Tag>
                  <h1>{read(model).name.value || "—"}</h1>
                  <p className="muted">
                    名称来源：{read(model).name.locale} · 描述来源：
                    {read(model).description.locale}
                  </p>
                  <p className="web-description">
                    {read(model).description.value || "—"}
                  </p>
                  <Space wrap>
                    {model.categoryIds.map((cid) => (
                      <Tag key={cid}>
                        {readTaxonomy(
                          categories.find((c) => c.id === cid)!,
                          request,
                          s.languages,
                          s.demo.emptyEnglish,
                        ) || "—"}
                      </Tag>
                    ))}
                    {model.tagIds.map((tid) => (
                      <Tag key={tid}>
                        {readTaxonomy(
                          tags.find((t) => t.id === tid)!,
                          request,
                          s.languages,
                          s.demo.emptyEnglish,
                        ) || "—"}
                      </Tag>
                    ))}
                  </Space>
                  <h3>模型文件</h3>
                  {read(model).files.map((f) => (
                    <Card key={f.id} size="small">
                      <strong>{f.name.value || f.physicalName}</strong>
                      <p>{f.description.value || "—"}</p>
                      <small>
                        物理文件：{f.physicalName} · {f.size}
                      </small>
                    </Card>
                  ))}
                  {(read(model).name.pending ||
                    read(model).description.pending) && (
                    <Alert
                      type="warning"
                      message="英文内容也为空：最终处理规则待确认。当前展示遵循演示配置。"
                    />
                  )}
                </div>
              </div>
            </>
          ) : (
            <Empty description="该模型暂不符合社区展示条件" />
          )
        ) : (
          <>
            <div className="web-page-heading">
              <div>
                <div className="eyebrow">UGEE MAKER COMMUNITY</div>
                <h1>
                  {personal
                    ? "个人中心 · ugee maker"
                    : searching
                      ? `搜索结果：${search}`
                      : "模型库"}
                </h1>
                <p className="muted">共享已保存内容，逐字段匹配与英文兜底</p>
              </div>
              <Input.Search
                placeholder="按当前展示名称精确包含搜索"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onSearch={(q) =>
                  navigate(
                    `/web/search?q=${encodeURIComponent(q)}&lang=${request}`,
                  )
                }
                style={{ width: 300 }}
                enterButton
              />
            </div>
            <div className="web-grid">
              {filtered.map((m) => {
                const c = read(m);
                return (
                  <Link key={m.id} to={`/web/models/${m.id}?lang=${request}`}>
                    <Card
                      cover={<img src={m.thumbnail} alt="模型占位图" />}
                      hoverable
                    >
                      <h3>{c.name.value || "—"}</h3>
                      <p className="muted">{m.designer}</p>
                      <small>
                        名称：{c.name.locale} · 描述：{c.description.locale}
                      </small>
                    </Card>
                  </Link>
                );
              })}
            </div>
            {!filtered.length && <Empty description="暂无匹配模型" />}
          </>
        )}
      </main>
    </div>
  );
}
