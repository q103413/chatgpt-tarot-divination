import React, { useState } from "react";
import lunar from "lunar-javascript";
import { astro } from "iztro";
import { generateChartByDatetime, chartToObject } from "qimen-dunjia";
import { Compass, RefreshCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { Art } from "./Art";
const { Solar } = lunar;
const pad = (n) => String(n).padStart(2, "0");
export const ymd = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
const civil = ({ date, time = "12:00" }) =>
  Solar.fromYmdHms(
    ...date.split("-").map(Number),
    ...time.split(":").slice(0, 2).map(Number),
    0,
  ).getLunar();
export function lunarLabel(l = civil({ date: ymd() })) {
  return (
    l.getYearInGanZhi() +
    "年 · " +
    l.getMonthInChinese() +
    "月" +
    l.getDayInChinese() +
    (l.getJieQi() ? " · " + l.getJieQi() : "")
  );
}
export function Calendar() {
  const [date, change] = useState(ymd()),
    l = civil({ date }),
    next = l.getNextJieQi();
  const shift = (d) => {
    const s = l.getSolar().next(d).toYmd();
    if (s >= "1901-01-01" && s <= "2099-12-31") change(s);
  };
  return (
    <section className="panel narrow calendar">
      <div className="row toolbar">
        <button title="前一天" onClick={() => shift(-1)}>
          <ChevronLeft />
        </button>
        <input
          type="date"
          aria-label="公历日期"
          min="1901-01-01"
          max="2099-12-31"
          value={date}
          onChange={(e) => {
            if (e.target.validity.valid && e.target.value)
              change(e.target.value);
          }}
        />
        <button title="后一天" onClick={() => shift(1)}>
          <ChevronRight />
        </button>
        <button className="end gold" onClick={() => change(ymd())}>
          今天
        </button>
      </div>
      <div className="bigDay">
        <h3>{+date.slice(-2)}</h3>
        <strong>{lunarLabel(l)}</strong>
        <p>
          星期{l.getSolar().getWeekInChinese()}　{l.getYearShengXiao()}年　
          {l.getMonthInGanZhi()}月　{l.getDayInGanZhi()}日
        </p>
      </div>
      <div className="pair">
        <div className="tile positive">
          <h3>宜</h3>
          <p>{l.getDayYi().join("　")}</p>
        </div>
        <div className="tile negative">
          <h3>忌</h3>
          <p>{l.getDayJi().join("　")}</p>
        </div>
      </div>
      <p>
        值日　{l.getZhiXing()}日　　星宿　{l.getXiu()}宿　　冲　
        {l.getDayChongDesc()}
      </p>
      <p>
        下一节气　{next.getName()} · {next.getSolar().toYmd()}
      </p>
      <small>宜忌为传统历书原文，供民俗查阅。请按实际情况安排日程。</small>
    </section>
  );
}
const elements = "木火土金水",
  palette = ["#73ceae", "#ef9580", "#dec077", "#eee9d9", "#87c4f5"];
const stems = "甲乙丙丁戊己庚辛壬癸",
  branches = "子丑寅卯辰巳午未申酉戌亥";
const traits = [
  "生长与拓展",
  "表达与热情",
  "稳固与承载",
  "判断与取舍",
  "流动与倾听",
];
const prompts = [
  "你想培养哪一种新习惯？从一次十分钟的练习开始。",
  "找一个你在乎的话题，尝试把它说给信任的人听。",
  "回看已经兑现的承诺，给生活里可靠的部分留一点位置。",
  "列出同时在做的事，选一件可以暂时放下的。",
  "记录最近改变你想法的一次对话，找出其中的新视角。",
];
const theme = (w) => traits[elements.indexOf(w)];
const tone = (w) => palette[elements.indexOf(w)];
function pillars(p) {
  const lunar = civil(p),
    b = lunar.getEightChar();
  const data = ["Year", "Month", "Day", "Time"].map((k, i) => ({
    name: "年月日时"[i] + "柱",
    pair: b["get" + k](),
    wx: b["get" + k + "WuXing"](),
    hide: b["get" + k + "HideGan"]().join(" "),
    na: b["get" + k + "NaYin"](),
    god: b["get" + k + "ShiShenGan"](),
  }));
  const wx = data.map((x) => x.wx).join(""),
    counts = [...elements].map((e) => wx.split(e).length - 1),
    day = data[2].wx[0];
  const cycles = b
    .getYun(p.sex === "男" ? 1 : 0)
    .getDaYun(10)
    .slice(1)
    .map((c) => ({
      from: c.getStartAge(),
      year: c.getStartYear(),
      g: c.getGanZhi(),
    }));
  const note =
    "日主为" +
    data[2].pair[0] +
    "（" +
    day +
    "），传统意象为" +
    theme(day) +
    "。" +
    prompts[elements.indexOf(day)];
  const text =
    data
      .map((x) =>
        [x.name, x.pair, x.wx, x.god, x.na, "藏干 " + x.hide].join(" · "),
      )
      .join("\n") +
    "\n" +
    [...elements].map((e, i) => e + " " + counts[i]).join("，") +
    "\n" +
    note;
  return { data, day, counts, cycles, text, note, label: lunarLabel(lunar) };
}
function Four({ b }) {
  return (
    <div className="panel">
      <h3>四柱命盘</h3>
      <div className="columns">
        {b.data.map((n) => (
          <div key={n.name} className="tile">
            <small>{n.name}</small>
            <p>{n.god}</p>
            {[...n.pair].map((v, i) => (
              <strong key={i} style={{ color: tone(n.wx[i]) }}>
                {v}
              </strong>
            ))}
            <p>{n.wx}</p>
            <small>{n.na}</small>
            <small>藏 {n.hide}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
function Bazi({ b }) {
  return (
    <>
      <Four b={b} />
      <div className="panel">
        <h3>五行分布</h3>
        <div className="bars">
          {b.counts.map((n, i) => (
            <div key={i} className="row" style={{ color: palette[i] }}>
              {elements[i]}
              <span>
                <i style={{ width: n * 12.5 + "%", background: palette[i] }} />
              </span>
              {n}
            </div>
          ))}
        </div>
        <p>{b.note}</p>
        <small>
          仅计四柱表层八字，不加权藏干、季节或旺衰。数量多少不代表优劣。
        </small>
      </div>
      <div className="panel">
        <h3>十年大运</h3>
        <div className="cycles">
          {b.cycles.map((c) => (
            <div key={c.year}>
              <small>{c.from} 岁起</small>
              <h3>{c.g}</h3>
              <small>{c.year} 年</small>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
const palaceThemes = {
  命宫: "自我认知与行动风格",
  父母: "长辈与成长环境",
  福德: "精神生活与休息",
  田宅: "居住空间与归属感",
  官禄: "工作与成就感",
  仆役: "合作与社交",
  迁移: "外部环境与适应",
  疾厄: "生活节奏与日常照顾",
  财帛: "资源与使用习惯",
  子女: "陪伴与创造力",
  夫妻: "亲密关系的相处方式",
  兄弟: "同辈之间的支持",
};
function ziwei(p) {
  const h = +p.time.split(":")[0];
  const z = astro.bySolar(
    p.date,
    Math.floor((h + 1) / 2),
    p.sex,
    true,
    "zh-CN",
  );
  const list = z.palaces.map((n) => ({
    name: n.name,
    position: n.heavenlyStem + n.earthlyBranch,
    main:
      n.majorStars
        .map((s) => s.name + (s.mutagen ? "化" + s.mutagen : ""))
        .join(" · ") || "空宫",
    minor: n.minorStars.map((s) => s.name).join(" · ") || "无",
    body: n.isBodyPalace,
  }));
  const title =
    "命主 " + z.soul + " · 身主 " + z.body + " · " + z.fiveElementsClass;
  return {
    title,
    list,
    text:
      title +
      "\n" +
      list
        .map((n) => [n.position, n.name, n.main, "辅星 " + n.minor].join("　"))
        .join("\n"),
  };
}
function Ziwei({ z }) {
  const [i, pick] = useState(z.list.findIndex((p) => p.name === "命宫")),
    p = z.list[i];
  return (
    <div className="panel">
      <h3>{z.title}</h3>
      <div className="palaces">
        {z.list.map((n, j) => (
          <button
            key={n.name}
            className={i === j ? "on" : ""}
            style={{
              gridArea: [
                "4/1",
                "3/1",
                "2/1",
                "1/1",
                "1/2",
                "1/3",
                "1/4",
                "2/4",
                "3/4",
                "4/4",
                "4/3",
                "4/2",
              ][j],
            }}
            onClick={() => pick(j)}
          >
            <small>
              {n.position}
              {n.body ? " · 身" : ""}
            </small>
            <strong>{n.name}</strong>
            <span>{n.main}</span>
          </button>
        ))}
        <div className="core">
          <Art id="ziwei" />
          <h3>紫微斗数</h3>
        </div>
      </div>
      <h4>
        {p.name} · {p.position} {p.body ? "（身宫）" : ""}
      </h4>
      <p>
        主星　{p.main}　　辅星　{p.minor}
      </p>
      <p>
        观察主题　{palaceThemes[p.name]}。
        {p.main === "空宫" ? "空宫指无主星坐守。" : ""}
      </p>
      <small>点选各宫查看星曜。按 iztro 默认排盘规则与时辰索引计算。</small>
    </div>
  );
}
function qimen(p) {
  const q = chartToObject(
    generateChartByDatetime(p.date.replaceAll("-", "") + p.time.slice(0, 2)),
  );
  const title = q.節氣 + " · " + q.三元 + " · " + q.陰陽 + "遁" + q.局數 + "局";
  const sub =
    "值符 " +
    q.值符 +
    " · 值使 " +
    q.值使 +
    " · " +
    q.日柱 +
    "日 " +
    q.時柱 +
    "时";
  const grid = q.方位.map((v, i) => [
    v,
    q.八神[i],
    q.九星[i],
    q.天門[i],
    q.天盤[i],
    q.地盤[i],
  ]);
  return {
    title,
    sub,
    grid,
    text:
      title +
      "\n" +
      sub +
      "\n方位 / 八神 / 九星 / 天门 / 天盘 / 地盘\n" +
      grid.map((a) => a.map((v) => v || "—").join("　")).join("\n"),
  };
}
function Qimen({ q }) {
  return (
    <div className="panel">
      <h3>{q.title}</h3>
      <p>{q.sub}</p>
      <div className="nine">
        {q.grid.map(([a, b, c, d, e, f]) => (
          <div key={a} className="tile">
            <small>
              {a}宫　{b}
            </small>
            <h3>{d || "中宫"}</h3>
            <p>{c}</p>
            <small>
              天 {e}　地 {f}
            </small>
          </div>
        ))}
      </div>
      <small>
        时家奇门 · 拆补法 · 上南下北。按 UTC+8
        整点排盘，夜子时次日，不做真太阳时校正。术语保留排盘库原字形。
      </small>
    </div>
  );
}
// A reproducible visual metaphor. The values are invented, not measured outcomes.
const relationship = [
  "同类 · 同行",
  "我生 · 表达",
  "我克 · 取舍",
  "克我 · 调整",
  "生我 · 学习",
];
function trend(b, year) {
  let last = 50;
  const rows = Array.from({ length: 90 }, (_, i) => {
    const y = year + i,
      stem = (y - 4) % 10,
      branch = (y - 4) % 12,
      delta = (Math.floor(stem / 2) - elements.indexOf(b.day) + 5) % 5;
    const open = last,
      close = Math.round(
        [63, 54, 49, 47, 67][delta] +
          11 * Math.sin(i * 0.63 + branch) +
          8 * Math.cos(i * 0.21 + b.counts[0]) +
          b.counts[delta],
      );
    last = close;
    return {
      open,
      close,
      h: Math.max(open, close) + 3 + stem,
      l: Math.min(open, close) - 3 - branch * 0.5,
      y,
      g: stems[stem] + branches[branch],
      i: i + 1,
      delta,
    };
  });
  return {
    rows,
    text:
      "按日主五行、年份干支和周期波动生成的娱乐图，不是预测。\n" +
      rows
        .map(
          (r) =>
            r.y +
            "年 " +
            r.g +
            " " +
            relationship[r.delta] +
            " · 示意值 " +
            r.close,
        )
        .join("\n"),
  };
}
function Kline({ t }) {
  const [index, change] = useState(
    Math.max(0, Math.min(89, new Date().getFullYear() - t.rows[0].y)),
  );
  const row = t.rows[index];
  function move(e) {
    const b = e.currentTarget.getBoundingClientRect();
    change(
      Math.max(
        0,
        Math.min(89, Math.floor(((e.clientX - b.left) / b.width) * 90)),
      ),
    );
  }
  return (
    <div className="panel">
      <h3>九十年主题图 · 娱乐模拟</h3>
      <p>
        {row.y} 年　{row.g}　{row.i} 岁　{relationship[row.delta]}
      </p>
      <svg
        className="chart"
        viewBox="0 0 900 300"
        preserveAspectRatio="none"
        onPointerMove={move}
        onClick={move}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={"M0 " + i * 75 + "H900"}
            stroke="#ffffff25"
            strokeDasharray="4 6"
          />
        ))}
        <rect x={index * 10 - 2} width="14" height="300" fill="#ffdd9944" />
        {t.rows.map(({ open, close, h, l }, i) => (
          <g
            key={i}
            transform={"translate(" + (i * 10 + 5) + " 300) scale(1 -3)"}
            style={{ color: close >= open ? "#69dfb7" : "#f99582" }}
          >
            <path
              d={"M0 " + l + "V" + h}
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <rect
              x="-3.5"
              y={Math.min(close, open)}
              width="7"
              height={Math.max(1, Math.abs(open - close))}
              fill="currentColor"
            />
          </g>
        ))}
      </svg>
      <div className="row">
        {[1, 15, 30, 45, 60, 75, 90].map((n) => (
          <small key={n} style={{ flex: 1, textAlign: "center" }}>
            {n}岁
          </small>
        ))}
      </div>
      <input
        aria-label="选择年份"
        type="range"
        min="0"
        max="89"
        value={index}
        onChange={(e) => change(+e.target.value)}
      />
      <p>{prompts[Math.floor(stems.indexOf(row.g[0]) / 2)]}</p>
      <small>
        出生年计 1
        岁。用日主与各公历年对应天干的五行关系选取主题，叠加人为设定的周期函数绘制蜡烛。图形仅作叙事，不表示吉凶、财富或真实运势。
      </small>
    </div>
  );
}
function calculate(kind, p, s) {
  if (kind === "qimen") {
    const q = qimen(p);
    return { q, text: q.text, title: p.date + " " + p.time.slice(0, 2) + "时" };
  }
  const b = pillars(p);
  if (kind === "match") {
    const other = pillars(s),
      diff = (elements.indexOf(other.day) - elements.indexOf(b.day) + 5) % 5;
    const message = [
      "你们分享相同的五行意象。聊聊面对同一件事时，做法有哪些差别。",
      "甲方生乙方。可以互相说说，什么时候想要建议，什么时候只想被听见。",
      "甲方克乙方。把「克」理解为边界，试着各自说出一条希望被尊重的习惯。",
      "乙方克甲方。遇到分歧时，能否给对方留出独立决定的空间？",
      "乙方生甲方。说一件最近被对方支持的小事，彼此表达感谢。",
    ][diff];
    return {
      b,
      other,
      message,
      title: b.day + "与" + other.day,
      text: "甲方\n" + b.text + "\n乙方\n" + other.text + "\n" + message,
    };
  }
  if (kind === "ziwei") {
    const z = ziwei(p);
    return { z, title: z.title, text: z.text };
  }
  if (kind === "kline") {
    const t = trend(b, +p.date.slice(0, 4));
    return { t, title: p.date.slice(0, 4) + " 年起", text: t.text };
  }
  return {
    b,
    title: b.data[2].pair + "日 · " + b.day + "日主",
    text:
      b.text +
      "\n大运\n" +
      b.cycles.map((c) => c.year + " 年起 " + c.g).join("\n"),
  };
}
export function Reading({ kind, report: r, produce, profile, setProfile }) {
  const q = kind === "qimen",
    pair = kind === "match";
  const [p, set] = useState(
    q
      ? { date: ymd(), time: pad(new Date().getHours()) + ":00" }
      : profile || { date: "", time: "12:00", sex: "女" },
  );
  const [s, second] = useState({ date: "", time: "12:00", sex: "男" });
  const [error, err] = useState("");
  function fields(n, change) {
    return (
      <div className="birth">
        <label>
          {q ? "起盘日期" : "出生日期"}
          <input
            type="date"
            min="1901-01-01"
            max={q ? "2099-12-31" : ymd()}
            value={n.date}
            required
            onChange={(e) => change({ ...n, date: e.target.value })}
          />
        </label>
        <label>
          {q ? "起盘时间" : "出生时间"}
          <input
            type="time"
            value={n.time}
            required
            onChange={(e) => change({ ...n, time: e.target.value })}
          />
        </label>
        {!q && kind !== "match" && kind !== "kline" && (
          <label>
            排盘性别
            <select
              value={n.sex}
              onChange={(e) => change({ ...n, sex: e.target.value })}
            >
              <option>女</option>
              <option>男</option>
            </select>
          </label>
        )}
      </div>
    );
  }
  function run(e) {
    e.preventDefault();
    try {
      const result = calculate(kind, p, s);
      if (!q) setProfile(p);
      produce(result);
      err("");
    } catch {
      err("排盘失败，请检查日期与时间是否在支持范围内。");
    }
  }
  if (!r)
    return (
      <form className="panel form narrow" onSubmit={run}>
        <div className="formhead">
          <Art id={kind} />
          <h3>
            {q ? "选择起盘时间" : pair ? "输入两人的出生信息" : "输入出生信息"}
          </h3>
          <p>公历 · 按东八区钟表时间填写，不校正真太阳时</p>
        </div>
        {pair && <h4>甲方</h4>}
        {fields(p, set)}
        {pair && (
          <>
            <h4>乙方</h4>
            {fields(s, second)}
          </>
        )}
        {kind === "kline" && (
          <small>根据出生八字生成创意主题图，数值为模拟数据。</small>
        )}
        {error && <p className="error">{error}</p>}
        <button className="solid">
          <Compass />
          {kind === "kline" ? "生成主题图" : "开始排盘"}
        </button>
        <small>出生信息仅用于本机计算。档案含排盘结果，请妥善保管。</small>
      </form>
    );
  return (
    <div className="stack results">
      <div className="row">
        <strong className="gold">{r.title}</strong>
        <button className="muted end" onClick={() => produce(null)}>
          <RefreshCcw size={15} />
          重新排盘
        </button>
      </div>
      {kind === "bazi" && <Bazi b={r.b} />}
      {r.z && <Ziwei z={r.z} />}
      {r.q && <Qimen q={r.q} />}
      {r.t && <Kline t={r.t} />}
      {r.other && (
        <>
          <div className="panel">
            <h3>
              甲方 · {r.b.day}　乙方 · {r.other.day}
            </h3>
            <p>
              {theme(r.b.day)}，{theme(r.other.day)}。
            </p>
            <p>{r.message}</p>
            <small>五行关系是对话引子，不能评价两个人是否适合在一起。</small>
          </div>
          <Four b={r.b} />
          <Four b={r.other} />
        </>
      )}
    </div>
  );
}
