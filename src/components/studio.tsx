"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  House,
  Package,
  ClipboardCheck,
  Calculator,
  Truck,
  ChartNoAxesCombined,
  Box,
  Tags,
  FileCheck2,
  Search,
  Plus,
  ArrowRight,
  Menu,
  X,
  ChevronRight,
  Cloud,
  Headphones,
  CupSoda,
  Lamp,
  HardDrive,
  Download,
  Upload,
  LayoutGrid,
  Sparkles,
  Ship,
  Settings2,
  Check,
  FileText,
  ImageIcon,
} from "lucide-react";
import { PhotoDesk } from "./photo-desk";
import { toast } from "sonner";
import { base, demos, economics, validate, type Item } from "@/lib/studio";
import { Workbench, download } from "./workbench";

const tools = [
  ["利润定价", Calculator, "#008776", "汇率 · 成本 · 目标售价"],
  ["物流装箱", Truck, "#386eca", "体积重 · 头程运费"],
  ["广告诊断", ChartNoAxesCombined, "#e36b31", "导入搜索词 CSV"],
  ["库存补货", Box, "#775ace", "交期 · 在途 · 采购量"],
  ["促销推演", Tags, "#cf4864", "折扣 · 增量 · 利润"],
  ["上架质检", FileCheck2, "#1384a8", "标题 · 搜索词字节"],
  ["英文报价", FileText, "#94712b", "数量 · 折扣 · 下载"],
  ["商品图片", ImageIcon, "#287a57", "尺寸 · 留白 · 导出"],
] as const;
const pages = [
  "运营概览",
  "商品档案",
  "待办清单",
  ...tools.slice(0, 7).map((t) => t[0]),
  "商品资料",
  "全部工具",
  "新建商品",
  "商品图片",
];
const storage = "nono.studio.v1";
type Store = { demo: Item[]; mine: Item[]; mode: "demo" | "mine" };
const initial: Store = { demo: demos, mine: [], mode: "demo" };
function checked(raw: string): Store {
  const db = JSON.parse(raw);
  if (
    !db ||
    !["demo", "mine"].includes(db.mode) ||
    ![db.mine, db.demo].every(
      (a) =>
        Array.isArray(a) &&
        a.every((i) => !validate(i)) &&
        new Set(a.map((i) => i.sku)).size === a.length,
    ) ||
    !db.demo.length
  )
    throw Error();
  return db;
}
export default function Studio({ signedIn }: { signedIn: boolean }) {
  const [db, setDB] = useState(initial),
    [ready, setReady] = useState(false),
    [problem, warn] = useState(false);
  const [idx, select] = useState(0),
    [page, setPage] = useState(0),
    [menu, toggle] = useState(false),
    [query, search] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const example = db.mode === "demo",
    items = db[db.mode],
    p = items[idx] ?? items[0] ?? base;
  function find() {
    search("");
    dialog.current?.showModal();
  }
  useEffect(() => {
    function route() {
      const id = Number(location.hash.slice(1));
      setPage(pages[id] ? id : 0);
      toggle(false);
      window.scrollTo(0, 0);
    }
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        find();
      }
      if (e.key === "Escape") toggle(false);
    }
    const load = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(storage);
        if (saved) {
          const value = checked(saved);
          setDB(value);
          select(
            Math.max(
              0,
              value[value.mode].findIndex(
                (i) => i.sku === sessionStorage.getItem(storage),
              ),
            ),
          );
        }
      } catch {
        warn(true);
      }
      route();
      setReady(true);
    });
    window.addEventListener("hashchange", route);
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(load);
      window.removeEventListener("hashchange", route);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (ready)
      try {
        sessionStorage.setItem(storage, p.sku);
      } catch {}
  }, [ready, p.sku]);
  function go(id: number, index?: number) {
    dialog.current?.close();
    toggle(false);
    if (index !== undefined) select(index);
    window.location.assign("#" + id);
    setPage(id);
    window.scrollTo(0, 0);
  }
  function persist(next: Store) {
    if (!ready || problem) {
      toast.error("本地存储不可用，请检查浏览器设置");
      return false;
    }
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      setDB(next);
      return true;
    } catch {
      toast.error("未能保存，请检查本地空间");
      return false;
    }
  }
  function save(value: Item) {
    const create = page === 12;
    const list = create ? db.mine : items;
    if (list.some((i, n) => (create || n !== idx) && i.sku === value.sku)) {
      toast.error("该 SKU 已存在");
      return;
    }
    if (
      !persist(
        create
          ? { ...db, mode: "mine", mine: [...list, value] }
          : { ...db, [db.mode]: items.map((i, n) => (n === idx ? value : i)) },
      )
    )
      return;
    toast.success(create ? "已加入我的商品" : "商品已更新，相关测算已同步");
    if (create) go(3, list.length);
  }
  const data = items.map(economics);
  const tasks = items.flatMap((i, n) => {
    const f = data[n],
      a: { n: number; id: number; label: string; tip: string }[] = [];
    if (f.gap || f.units)
      a.push({
        n,
        id: 6,
        label: f.gap ? "交期内缺 " + f.gap + " 件" : "安排补货",
        tip: "30 天建议补 " + f.units + " 件",
      });
    if (f.margin < i.target)
      a.push({
        n,
        id: 3,
        label: "利润低于目标",
        tip: "贡献率 " + f.margin.toFixed(1) + "%，目标 " + i.target + "%",
      });
    if (!i.title.trim() || !i.keywords.trim())
      a.push({ n, id: 8, label: "完善上架资料", tip: "补齐标题与搜索词" });
    return a;
  });
  const nav = (id: number, Icon: typeof House) => (
    <button key={id} className={page === id ? "on" : ""} onClick={() => go(id)}>
      <Icon />
      {pages[id]}
      {id === 2 && <small>{tasks.length}</small>}
    </button>
  );
  const mode = (
    <button
      className="switcher"
      onClick={() => {
        if (persist({ ...db, mode: example ? "mine" : "demo" })) go(0, 0);
      }}
    >
      <HardDrive />
      {example ? "示例空间" : "我的空间"}
      <span>切换</span>
    </button>
  );
  const list = (
    <section className="panel">
      <h2>
        商品档案 <small>{items.length}</small>
        <button onClick={() => (page === 1 ? go(12) : go(1))}>
          {page === 1 ? "新建商品" : "查看全部"} <ArrowRight />
        </button>
      </h2>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {["商品 / SKU", "售价", "贡献率", "库存", "状态", ""].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.slice(0, page === 1 ? items.length : 4).map((i, n) => {
              const Icon =
                (example && [Headphones, CupSoda, Lamp][n]) || Package;
              const pending = tasks.find((a) => a.n === n);
              return (
                <tr key={i.sku} onClick={() => go(10, n)}>
                  <td>
                    <button>
                      <i
                        style={{
                          background: ["#e2ecec", "#f8e8da", "#ece7fb"][n % 3],
                        }}
                      >
                        <Icon />
                      </i>
                      <strong>
                        {i.name}
                        <small>{i.sku}</small>
                      </strong>
                    </button>
                  </td>
                  <td>${i.price.toFixed(2)}</td>
                  <td>{data[n].margin.toFixed(1)}%</td>
                  <td>{i.stock}</td>
                  <td>
                    <span className={pending ? "flag" : "fine"}>
                      {pending ? pages[pending.id] : "正常"}
                    </span>
                  </td>
                  <td>
                    <ChevronRight />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!items.length && (
        <button className="primary" onClick={() => go(12)}>
          添加第一件商品
        </button>
      )}
    </section>
  );
  const todo = (
    <section className="panel">
      <h2>
        待办清单 <small>{tasks.length}</small>
        {page !== 2 && (
          <button onClick={() => go(2)}>
            全部 <ArrowRight />
          </button>
        )}
      </h2>
      {tasks
        .slice(0, page === 2 ? tasks.length : 4)
        .map(({ n, id, label, tip }) => {
          const [, Icon, color] = tools[id - 3];
          return (
            <button
              key={n + ":" + id}
              className="task"
              onClick={() => go(id, n)}
            >
              <i style={{ color, background: color + "12" }}>
                <Icon />
              </i>
              <strong>
                {label}
                <small>
                  {items[n].name} · {tip}
                </small>
              </strong>
              <ChevronRight />
            </button>
          );
        })}
      {!tasks.length && <p>当前没有库存、利润或资料提醒。</p>}
    </section>
  );
  const toolGrid = (
    <section className="panel">
      <h2>
        快捷工具
        <button onClick={() => go(page === 11 ? 0 : 11)}>
          {page === 11 ? "返回概览" : "全部工具"}
          <ArrowRight />
        </button>
      </h2>
      <div className="shortcuts">
        {tools.map(([name, Icon, color, desc], n) => (
          <button key={name} onClick={() => go(n === 7 ? 13 : n + 3)}>
            <i style={{ color, background: color + "14" }}>
              <Icon />
            </i>
            {name}
            {page === 11 && <small>{desc}</small>}
          </button>
        ))}
      </div>
      {page === 11 && (
        <div className="row">
          <Link href="/lab">独立计算器 ↗</Link>
          <Link href="/simulation">30 天曲线与历史方案 ↗</Link>
          <Link href="/dashboard">云端 AI 内容与图片 ↗</Link>
        </div>
      )}
    </section>
  );
  const match = (s: string) =>
    s.toLowerCase().includes(query.toLowerCase().trim());
  return (
    <div className="studio">
      {menu && (
        <button
          className="veil"
          aria-label="收起导航"
          onClick={() => toggle(false)}
        />
      )}
      <aside className={menu ? "open" : ""}>
        <button className="brand" onClick={() => go(0)}>
          <i>
            <Ship />
          </i>
          Nono<span>跨境通</span>
        </button>
        <nav>
          <h4>工作空间</h4>
          {nav(0, House)}
          {nav(1, Package)}
          {nav(2, ClipboardCheck)}
          <h4>运营工具</h4>
          {tools.map(([, Icon], n) => nav(n === 7 ? 13 : n + 3, Icon))}
          <h4>内容创作</h4>
          <Link href="/dashboard">
            <Sparkles />
            AI 创作中心
            <Cloud />
          </Link>
        </nav>
        {mode}
      </aside>
      <main>
        <header>
          <button
            className="mobile"
            aria-label="导航"
            onClick={() => toggle(true)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <button className="crumb" onClick={() => go(0)}>
            <LayoutGrid />
            工作台
          </button>
          <ChevronRight className="crumb" />
          <b>{pages[page]}</b>
          <button className="finder" onClick={find}>
            <Search />
            <span>搜索商品或工具</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button className="bell" aria-label="待办清单" onClick={() => go(2)}>
            <ClipboardCheck />
            {tasks.length > 0 && <em />}
          </button>
          <Link className="account" href={signedIn ? "/dashboard" : "/login"}>
            <Cloud />
            {signedIn ? "云端项目" : "登录"}
          </Link>
        </header>
        <div className="desk" key={page}>
          {problem && (
            <p role="alert">浏览器存储异常，已暂停写入，原数据未覆盖。</p>
          )}
          {page === 0 && (
            <>
              <section className="hero">
                <div className="row">
                  <span className="dot" />
                  {example ? "示例数据" : "本机数据"}　/　{items.length} 件商品
                </div>
                <h1>跨境运营工作台</h1>
                <p>
                  {tasks.length
                    ? "今天有 " +
                      tasks.length +
                      " 项待办，" +
                      (tasks[0].id === 6
                        ? "优先查看库存风险。"
                        : "从" + pages[tasks[0].id] + "开始。")
                    : "从一件商品开始，管理成本、上架与补货。"}
                </p>
                <div className="row">
                  <button className="primary" onClick={() => go(12)}>
                    <Plus />
                    新建商品
                  </button>
                  <button
                    className="secondary"
                    onClick={() => go(tasks.length ? 2 : 11)}
                  >
                    {tasks.length ? "处理待办" : "浏览工具"}
                    <ArrowRight />
                  </button>
                </div>
              </section>
              {toolGrid}
              <div className="columns">
                {list}
                {todo}
              </div>
            </>
          )}
          {page === 1 && (
            <>
              {list}
              <section className="panel">
                <h2>本地数据</h2>
                <p>
                  商品保存在当前浏览器，与云端项目分开。导入备份只合并我的商品，遇到相同
                  SKU 将跳过。
                </p>
                <div className="row">
                  <button
                    className="secondary"
                    onClick={() =>
                      download("Nono-backup.json", JSON.stringify(db))
                    }
                  >
                    <Download />
                    导出备份
                  </button>
                  <label className="secondary">
                    <Upload />
                    导入备份
                    <input
                      hidden
                      type="file"
                      accept=".json"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        try {
                          const incoming = checked(
                            await file.text(),
                          ).mine.filter(
                            (i) => !db.mine.some((v) => v.sku === i.sku),
                          );
                          if (
                            persist({
                              ...db,
                              mine: [...db.mine, ...incoming],
                              mode: "mine",
                            })
                          ) {
                            select(0);
                            toast.success(
                              "新增 " + incoming.length + " 件商品",
                            );
                          }
                        } catch {
                          toast.error("请选择有效的 Nono 备份");
                        }
                      }}
                    />
                  </label>
                </div>
              </section>
            </>
          )}
          {page === 2 && todo}
          {page === 11 && toolGrid}
          {((page >= 3 && page <= 10) || page === 12 || page === 13) && (
            <>
              <div className="row">
                <h1>{pages[page]}</h1>
                {page !== 12 && items.length > 0 && (
                  <>
                    <select
                      aria-label="选择商品"
                      value={idx}
                      onChange={(e) => select(+e.target.value)}
                    >
                      {items.map((i, n) => (
                        <option value={n} key={i.sku}>
                          {example ? "示例 · " : ""}
                          {i.name}
                        </option>
                      ))}
                    </select>
                    <button onClick={() => go(10)}>
                      <Settings2 />
                      资料
                    </button>
                  </>
                )}
              </div>
              {page === 13 ? (
                <PhotoDesk sku={p.sku} />
              ) : items.length || page === 12 ? (
                <Workbench
                  key={JSON.stringify([idx, p])}
                  item={page === 12 ? base : p}
                  page={page}
                  save={save}
                  go={go}
                />
              ) : (
                list
              )}
            </>
          )}
          <footer>
            <Check />
            仅保存在此浏览器 · {example ? "示例空间" : "我的空间"}
            <button onClick={() => go(1)}>管理数据</button>
            <Link href="/simulation#faq">帮助</Link>
          </footer>
        </div>
      </main>
      <dialog ref={dialog}>
        <div className="row">
          <Search />
          <input
            autoFocus
            placeholder="搜索 SKU、商品名或工具"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <button onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {pages.map(
          (s, n) =>
            match(s) && (
              <button key={n} onClick={() => go(n)}>
                {s}
                <ChevronRight />
              </button>
            ),
        )}
        {items.map(
          (i, n) =>
            match(i.name + i.sku) && (
              <button key={i.sku} onClick={() => go(10, n)}>
                {i.name} · {i.sku}
                <ChevronRight />
              </button>
            ),
        )}
      </dialog>
    </div>
  );
}
