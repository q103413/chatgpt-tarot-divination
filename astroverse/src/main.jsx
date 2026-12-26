import React, {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Compass,
  ScrollText,
  Archive as Box,
  ChevronDown,
  ArrowUpRight,
  ArrowLeft,
  Settings2,
  Sparkles,
  X,
  Menu,
  Star,
  Download,
  Trash2,
  Send,
  Check,
  Bookmark,
  ImageDown,
} from "lucide-react";
import { poster } from "./poster";
import { Sky, Wheel } from "./Sky";
import { Art, Spark, Rosette } from "./Art";
import { Reading, Calendar, lunarLabel } from "./Reading";
import { Oracle } from "./Oracle";
import "./style.css";

const tools = [
  ["bazi", "八字排盘", "四柱八字 · 五行大运", "命理", "#e6b370"],
  ["ziwei", "紫微斗数", "十二宫位 · 星曜解析", "命理", "#c498ff"],
  ["kline", "人生 K 线", "流年起伏 · 人生轨迹", "命理", "#67dcbe"],
  ["tarot", "塔罗占卜", "抽取牌阵 · 聆听内心", "占卜", "#96b7ff"],
  ["liuyao", "周易六爻", "铜钱起卦 · 本卦之卦", "占卜", "#f4c77d"],
  ["qimen", "奇门遁甲", "时家奇门 · 九宫布局", "命理", "#7bd5e8"],
  ["match", "姻缘合盘", "双人命盘 · 相处之道", "生活", "#fc9aaa"],
  ["dream", "梦境解析", "梦境意象 · 自我觉察", "生活", "#ac9ff5"],
  ["sign", "每日灵签", "一日一签 · 静心寄语"],
  ["calendar", "每日黄历", "节气时令 · 每日宜忌"],
  ["archive", "命理档案", "保存在当前浏览器的探索记录"],
  ["ai", "AI 问道", "围绕盘面与意象，展开一段对话"],
];
const find = (id) => tools.find((t) => t[0] === id);
const C = createContext();
const useApp = () => useContext(C);
const read = (key, def) => {
  try {
    return JSON.parse(localStorage.getItem("astro-" + key)) ?? def;
  } catch {
    return def;
  }
};
function persist(key, data) {
  try {
    localStorage.setItem("astro-" + key, JSON.stringify(data));
    return true;
  } catch {
    alert("本地存储不可用或空间已满，请导出后清理记录。");
    return false;
  }
}
function download(text, name) {
  const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function Header() {
  const { page, go, settings, setSettings } = useApp(),
    [menu, show] = useState(false),
    ref = useRef();
  useEffect(() => {
    const clear = (e) => {
      if (!ref.current?.contains(e.target) || e.key === "Escape") show(false);
    };
    document.addEventListener("pointerdown", clear);
    document.addEventListener("keydown", clear);
    return () => {
      document.removeEventListener("pointerdown", clear);
      document.removeEventListener("keydown", clear);
    };
  }, []);
  function link(id) {
    show(false);
    go(id);
  }
  return (
    <header>
      <div className="bar wrap">
        <button className="brand" onClick={() => link("home")}>
          <Rosette />
          <span>玄枢</span>
          <small>ASTROVERSE</small>
        </button>
        <nav ref={ref}>
          <button
            className={page === "home" ? "current" : ""}
            onClick={() => link("home")}
          >
            观星台
          </button>
          <button
            aria-expanded={menu}
            className={
              "discover " +
              (find(page)?.[3] || page === "sign" ? "current" : "")
            }
            onClick={() => show(!menu)}
          >
            <Menu className="mobile" />
            <span>命理探索</span>
            <ChevronDown size={14} />
          </button>
          <button
            className={page === "calendar" ? "current" : ""}
            onClick={() => link("calendar")}
          >
            每日黄历
          </button>
          <button
            className={page === "archive" ? "current" : ""}
            onClick={() => link("archive")}
          >
            命理档案
          </button>
          {menu && (
            <div className="drop">
              {tools.slice(0, 11).map(([id, name, , , c]) => (
                <button key={id} style={{ "--t": c }} onClick={() => link(id)}>
                  <Spark s={11} />
                  {name}
                </button>
              ))}
            </div>
          )}
        </nav>
        <div className="barActions">
          <button
            className="icon"
            title="偏好设置"
            onClick={() => setSettings(true)}
          >
            <Settings2 />
          </button>
          <button className="aiLink" onClick={() => link("ai")}>
            <Sparkles size={17} />
            AI 问道
          </button>
        </div>
      </div>
    </header>
  );
}
function Home() {
  const { go } = useApp(),
    [filter, pick] = useState("全部");
  return (
    <>
      <section className="hero">
        <Sky />
        <div className="wrap stage">
          <div className="intro">
            <button className="day" onClick={() => go("calendar")}>
              <Spark s={15} />
              {lunarLabel()}
              <i />
            </button>
            <h1>
              观星问道<small>玄枢</small>
            </h1>
            <p>以星辰为引，探索你的命理宇宙</p>
            <div className="buttons">
              <button className="solid" onClick={() => go("bazi")}>
                <Compass />
                开启排盘
              </button>
              <button className="ghost" onClick={() => go("sign")}>
                <ScrollText />
                今日灵签
              </button>
            </div>
          </div>
          <Wheel />
        </div>
      </section>
      <section className="wrap gallery">
        <div className="row sectionhead">
          <h2>
            <Spark s={22} />
            术数万象
            <span />
          </h2>
          <div className="filters">
            {["全部", "命理", "占卜", "生活"].map((t) => (
              <button
                key={t}
                className={filter === t ? "selected" : ""}
                onClick={() => pick(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="grid">
          {tools
            .filter((t) => t[3] && (filter === "全部" || t[3] === filter))
            .map(([id, title, desc, , c]) => (
              <button
                key={id}
                style={{ "--t": c }}
                className="portal"
                onClick={() => go(id)}
              >
                <Art id={id} />
                <h3>{title}</h3>
                <p>{desc}</p>
                <span>
                  进入探索 <ArrowUpRight size={14} />
                </span>
              </button>
            ))}
        </div>
      </section>
    </>
  );
}
function Page({ children }) {
  const { page, go } = useApp(),
    [, title, desc] = find(page);
  return (
    <main className="wrap subpage">
      <div className="fixedsky">
        <Sky />
      </div>
      <div className="row pagehead">
        <button className="muted" onClick={() => go("home")}>
          <ArrowLeft size={17} />
          观星台
        </button>
        <span> / </span>
        {title}
      </div>
      <h2>
        <Spark s={23} />
        {title}
        <Spark s={23} />
      </h2>
      <p className="subtitle">{desc}</p>
      {children}
    </main>
  );
}
function Dialog({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <div className="row">
        <h3>{title}</h3>
        <button className="icon end" aria-label="关闭" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Settings() {
  const { config, setConfig, setSettings, auto, setAuto } = useApp();
  const [v, set] = useState(config);
  function commit(e) {
    e.preventDefault();
    if (v.url) {
      let u;
      try {
        u = new URL(v.url);
      } catch {
        return alert("请填写完整的接口地址");
      }
      if (
        u.protocol !== "https:" &&
        !(
          u.protocol === "http:" &&
          ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname)
        )
      )
        return alert("需要 HTTPS 或本机地址。");
      if (!v.model.trim()) return alert("请填写模型名称");
    }
    setConfig(v);
    setSettings(false);
  }
  return (
    <Dialog title="偏好设置" close={() => setSettings(false)}>
      <form className="form" onSubmit={commit}>
        <label className="row">
          <input
            type="checkbox"
            checked={auto}
            onChange={(e) => {
              persist("auto", e.target.checked);
              setAuto(e.target.checked);
            }}
          />
          自动保存新解读到本机档案
        </label>
        <h4>在线 AI · 可选</h4>
        <p>
          支持 Chat Completions 兼容接口。仅在「AI
          问道」中主动开启在线模式后，才会发送当前对话与附带的解读摘要。请使用可信服务，避免输入敏感信息。
        </p>
        {["url", "model", "token"].map((key, i) => (
          <label key={key}>
            {["完整接口地址", "模型名称", "API Key"][i]}
            <input
              autoComplete="off"
              type={i === 0 ? "url" : i === 2 ? "password" : "text"}
              placeholder={
                ["https://…/v1/chat/completions", "模型 ID", "仅当前页面有效"][
                  i
                ]
              }
              value={v[key]}
              onChange={(e) =>
                set({
                  ...v,
                  [key]: e.target.value,
                  ...(i ? {} : { token: "" }),
                })
              }
            />
          </label>
        ))}
        <small>
          接口配置仅在本次打开期间保留。服务端需支持浏览器跨域访问。
        </small>
        <div className="buttons">
          <button
            type="button"
            className="ghost"
            onClick={() => set({ url: "", model: "", token: "" })}
          >
            清空配置
          </button>
          <button className="solid">保存设置</button>
        </div>
      </form>
    </Dialog>
  );
}
function ReportActions({ report }) {
  const { records, update, ask, reopen, page } = useApp(),
    saved = records.some((r) => r.id === report.id);
  return (
    <div className="buttons reportActions">
      <button className="solid" onClick={() => ask(report)}>
        <Sparkles />
        继续问道
      </button>
      <button
        className="ghost"
        disabled={saved}
        onClick={() => update([report, ...records])}
      >
        {saved ? <Check /> : <Bookmark />}
        {saved ? "已入档" : "保存档案"}
      </button>
      <button
        title="导出解读"
        className="ghost"
        onClick={() =>
          download(
            report.title +
              "\n\n" +
              report.text +
              "\n\n仅供传统文化体验与娱乐。",
            report.title + ".txt",
          )
        }
      >
        <Download />
        导出
      </button>
      <button
        title="下载星笺图片"
        className="ghost"
        onClick={() => poster(report)}
      >
        <ImageDown />
        星笺
      </button>
      {page === "archive" && report.kind && (
        <button className="ghost" onClick={() => reopen(report)}>
          还原盘面
        </button>
      )}
    </div>
  );
}
function Archive() {
  const { records, update } = useApp();
  const [current, view] = useState(null),
    [q, set] = useState(""),
    [fav, only] = useState(false);
  const list = records.filter(
    (n) =>
      (!fav || n.star) &&
      (n.title + " " + n.text).toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <div className="panel narrow">
      <div className="row toolbar">
        <input
          type="search"
          placeholder="搜索解读…"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <button className={fav ? "gold" : ""} onClick={() => only(!fav)}>
          <Star size={16} />
          收藏
        </button>
        <button
          onClick={() => {
            if (records.length)
              download(JSON.stringify(records, null, 2), "玄枢档案.json");
          }}
          disabled={!records.length}
        >
          <Download size={16} />
          导出全部
        </button>
      </div>
      {list.map((r) => (
        <div className="row record" key={r.id}>
          <button onClick={() => view(r)}>
            <strong>{r.title}</strong>
            <small>{new Date(r.id).toLocaleString()}</small>
          </button>
          <button
            title="收藏记录"
            className={"icon end " + (r.star ? "gold" : "")}
            onClick={() =>
              update(
                records.map((x) =>
                  x.id === r.id ? { ...x, star: !x.star } : x,
                ),
              )
            }
          >
            <Star fill={r.star ? "currentColor" : "none"} />
          </button>
          <button
            title="删除记录"
            className="icon"
            onClick={() => {
              if (confirm("删除该记录？"))
                update(records.filter((x) => x.id !== r.id));
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {!list.length && (
        <div className="empty">
          <Box />
          <p>暂无{records.length ? "匹配的" : "已保存的"}解读</p>
        </div>
      )}
      {current && (
        <Dialog title={current.title} close={() => view(null)}>
          <p className="pre">{current.text}</p>
          <ReportActions report={current} />
        </Dialog>
      )}
    </div>
  );
}
function Chat() {
  const {
    config,
    setSettings,
    attached,
    detach,
    log,
    setLog,
    online,
    switchAI,
  } = useApp();
  const [draft, set] = useState(""),
    [busy, wait] = useState(false);
  const view = useRef(),
    cancel = useRef();
  useEffect(() => {
    if (view.current) view.current.scrollTop = view.current.scrollHeight;
  }, [log]);
  useEffect(() => () => cancel.current?.abort(), []);
  const ready = config.url && config.model;
  async function submit(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    const items = [...log, { role: "user", content: text }];
    if (!online || !ready) {
      const answer = offline(text, attached);
      setLog([...items, { role: "assistant", content: answer }]);
      set("");
      return;
    }
    wait(true);
    try {
      cancel.current = new AbortController();
      const messages = [
        {
          role: "system",
          content:
            "你是玄枢，提供东方传统文化与象征意象的中文讲解。简洁温和，指出解读的不确定性，不做确定预言或医疗、投资等决策建议。不得重算或修改附带的排盘数据。" +
            (attached ? "以下是用户提供的解读资料：\n" + attached.text : ""),
        },
        ...items,
      ];
      const r = await fetch(config.url, {
        method: "POST",
        credentials: "omit",
        redirect: "error",
        headers: {
          "Content-Type": "application/json",
          ...(config.token ? { Authorization: "Bearer " + config.token } : {}),
        },
        body: JSON.stringify({ model: config.model, messages }),
        signal: AbortSignal.any([
          AbortSignal.timeout(60000),
          cancel.current.signal,
        ]),
      });
      if (!r.ok) throw Error("HTTP " + r.status);
      const answer = (await r.json()).choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer) throw Error("未收到文本");
      setLog([...items, { role: "assistant", content: answer }]);
      set("");
    } catch (err) {
      if (!cancel.current?.signal.aborted)
        alert("连接失败，请检查接口、密钥与跨域设置。" + err.message);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="panel narrow chat">
      <div className="row toolbar">
        <button
          className={!online ? "gold" : ""}
          disabled={busy}
          onClick={() => switchAI(false)}
        >
          本地指南
        </button>
        <button
          disabled={busy}
          className={online ? "gold" : ""}
          onClick={() => (ready ? switchAI(true) : setSettings(true))}
        >
          在线 AI
        </button>
        <button
          disabled={busy}
          className="end"
          onClick={() => {
            detach();
            setLog([]);
          }}
        >
          清空对话
        </button>
      </div>
      {attached && (
        <div className="row quote">
          <ScrollText size={16} />
          {attached.title}
          <button
            className="end"
            disabled={busy}
            onClick={() => {
              detach();
              setLog([]);
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <div className="thread" ref={view}>
        {!log.length && (
          <div className="empty">
            <Rosette size={54} />
            <h3>{attached ? "从这份解读开始" : "你想了解什么？"}</h3>
            <p>
              {online
                ? "在线模式会向 " +
                  new URL(config.url).host +
                  " 发送本次对话与附带解读。"
                : "当前为本地关键词指南。配置在线 AI 后可自由追问。"}
            </p>
            <div className="buttons">
              {[
                attached ? "回顾我的解读" : "什么是日主？",
                "怎么看五行？",
                "如何理解变爻？",
              ].map((t) => (
                <button key={t} className="ghost" onClick={() => set(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}
        {log.map((m, i) => (
          <p className={"pre bubble " + m.role} key={i}>
            {m.content}
          </p>
        ))}
        {busy && <p>正在生成解读…</p>}
      </div>
      <form className="row" onSubmit={submit}>
        <input
          disabled={busy}
          value={draft}
          onChange={(e) => set(e.target.value)}
          placeholder="写下你的问题…"
          maxLength={3600}
        />
        <button className="solid" disabled={busy || !draft.trim()}>
          <Send size={17} />
          发送
        </button>
      </form>
    </div>
  );
}
function offline(text, r) {
  if (r && /解读|回顾|总结/.test(text))
    return r.text + "\n\n不妨从中选一个引起共鸣的词，写下它对应的真实经历。";
  if (/五行|日主|八字/.test(text))
    return "出生当天的天干称为日主，是四柱的一个参照点。五行图只计八个字表层的木、火、土、金、水各有几个。它没有衡量月令和藏干，也不能据此判断一个人的能力。";
  if (/变爻|六爻/.test(text))
    return "从下往上看六次投掷。六为老阴，变成阳；九为老阳，变成阴。把所有变爻翻转后得到之卦。可以把本卦和之卦当作两种观察问题的角度。";
  if (/紫微|宫/.test(text))
    return "十二宫是十二个观察主题。先读命宫，再看与你的问题有关的宫位。空宫表示这个宫没有主星，并不代表相应的生活领域缺失。";
  if (/塔罗|逆位/.test(text))
    return "正位可以看作主题的展开，逆位可以看作阻碍或另一种可能。试着找出三张牌的相似之处，再用一个现实中的反例检查自己的联想。";
  return (
    "本地指南可以讲解日主、五行、紫微宫位、塔罗逆位和六爻。" +
    (r ? "输入「回顾我的解读」可重读这次记录。" : "") +
    "开放式对话请先配置在线 AI。"
  );
}
function App() {
  const route = () => find(location.hash.slice(1))?.[0] || "home";
  const [page, setPage] = useState(route),
    [records, setRecords] = useState(() => read("records", [])),
    [auto, setAuto] = useState(() => read("auto", false));
  const [settings, setSettings] = useState(false),
    [config, setConfig] = useState({ url: "", model: "", token: "" }),
    [attached, attach] = useState(null),
    [log, setLog] = useState([]),
    [online, mode] = useState(false);
  const [reports, setReports] = useState({}),
    [profile, setProfile] = useState(null);
  useEffect(() => {
    const change = () => {
      setPage(route());
      scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title = (find(page)?.[1] || "观星台") + " · 玄枢 AstroVerse";
  }, [page]);
  function go(k) {
    location.hash = k;
    setPage(k);
    scrollTo(0, 0);
  }
  function update(next) {
    if (persist("records", next)) setRecords(next);
  }
  function produce(data) {
    if (!data) {
      setReports((prev) => ({ ...prev, [page]: null }));
      return;
    }
    const result = {
      ...data,
      kind: page,
      id: Date.now(),
      title: find(page)[1] + " · " + data.title,
    };
    setReports((prev) => ({ ...prev, [page]: result }));
    if (auto) update([result, ...records]);
  }
  const ask = (r) => {
    attach(r);
    setLog([]);
    mode(false);
    go("ai");
  };
  const props = {
    kind: page,
    report: reports[page],
    produce,
    profile,
    setProfile,
  };
  return (
    <C.Provider
      value={{
        page,
        go,
        reopen: (r) => {
          setReports((prev) => ({ ...prev, [r.kind]: r }));
          go(r.kind);
        },
        records,
        update,
        auto,
        setAuto,
        settings,
        setSettings,
        config,
        setConfig: (v) => {
          setConfig(v);
          mode(false);
          setLog([]);
        },
        ask,
        attached,
        detach: () => attach(null),
        log,
        setLog,
        online,
        switchAI: (v) => {
          if (v !== online) {
            mode(v);
            setLog([]);
          }
        },
      }}
    >
      <Header />
      {page === "home" ? (
        <Home />
      ) : (
        <Page key={page}>
          {page === "archive" ? (
            <Archive />
          ) : page === "calendar" ? (
            <Calendar />
          ) : page === "ai" ? (
            <Chat />
          ) : ["tarot", "liuyao", "sign", "dream"].includes(page) ? (
            <Oracle {...props} />
          ) : (
            <Reading {...props} />
          )}
          {reports[page] && <ReportActions report={reports[page]} />}
        </Page>
      )}
      <footer className="wrap">
        <Spark s={12} /> 玄枢 · 传统文化与娱乐体验，解读仅供自我反思{" "}
        <Spark s={12} />
      </footer>
      {settings && <Settings />}
    </C.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
