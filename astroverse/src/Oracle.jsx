import React, { useState, useEffect, useRef } from "react";
import {
  RefreshCcw,
  Sun,
  Moon,
  Star,
  Scale,
  WandSparkles,
  Feather,
  Flower2,
  Crown,
  Church,
  Heart,
  Castle,
  Globe,
  Flame,
  Mountain,
  Hourglass,
  Skull,
  Droplets,
  Link,
  Flag,
  ScrollText,
  Orbit,
  Ship,
} from "lucide-react";
import { CardBack, Art } from "./Art";
import { ymd } from "./Reading";

const arcana = [
  [
    "愚者",
    Feather,
    "启程",
    "尝试一次没有完美准备的小行动。",
    "检查是否忽略了承诺或现实限制。",
  ],
  [
    "魔术师",
    WandSparkles,
    "创造",
    "把手边已有的资源组合起来。",
    "避免用更多工具代替真正的练习。",
  ],
  [
    "女祭司",
    Moon,
    "直觉",
    "给沉默一点时间，倾听心里最轻的声音。",
    "分辨直觉与对结果的预设。",
  ],
  [
    "皇后",
    Flower2,
    "滋养",
    "给正在萌芽的想法稳定的照料。",
    "别让照顾别人挤占自己的休息。",
  ],
  [
    "皇帝",
    Crown,
    "秩序",
    "为眼前的问题设定清晰边界。",
    "看看僵化的规则能否留出弹性。",
  ],
  [
    "教皇",
    Church,
    "传承",
    "找一位值得请教的同行。",
    "重新审视从未质疑过的习惯。",
  ],
  [
    "恋人",
    Heart,
    "选择",
    "让行动和真正在乎的价值一致。",
    "确认你是否为了迎合而隐藏需求。",
  ],
  [
    "战车",
    Ship,
    "方向",
    "把精力集中在一个明确的目标上。",
    "先辨认方向，再决定是否加速。",
  ],
  [
    "力量",
    Flame,
    "耐心",
    "用持续而温和的行动回应困难。",
    "不必靠硬撑证明自己。",
  ],
  [
    "隐者",
    Mountain,
    "独处",
    "关掉片刻噪声，写下自己的答案。",
    "留意独处是否正变成逃避。",
  ],
  [
    "命运之轮",
    Orbit,
    "变化",
    "面对变化，寻找仍可掌握的部分。",
    "留意反复出现却未曾处理的模式。",
  ],
  [
    "正义",
    Scale,
    "平衡",
    "先列出事实，再讨论感受。",
    "换位思考自己的判断是否公平。",
  ],
  [
    "倒吊人",
    Hourglass,
    "换位",
    "试着从相反的角度重述问题。",
    "给无休止的等待设一个复盘日。",
  ],
  [
    "死神",
    Skull,
    "更替",
    "让已经结束的阶段安静落幕。",
    "想想哪份留恋阻碍了新开始。",
  ],
  [
    "节制",
    Droplets,
    "调和",
    "用可持续的节奏代替突然用力。",
    "先注意生活里失衡的一个细节。",
  ],
  ["恶魔", Link, "束缚", "辨认你对一种习惯的依赖。", "尝试打破一个惯性反应。"],
  [
    "高塔",
    Castle,
    "重建",
    "把过时的假设重新拿出来验证。",
    "面对不舒服的信号，允许自己调整。",
  ],
  [
    "星星",
    Star,
    "希望",
    "让一个遥远的愿望变成今天的小事。",
    "回忆曾经带给你力量的一件事。",
  ],
  [
    "月亮",
    Moon,
    "迷雾",
    "不确定时先收集更多线索。",
    "区分真实发生的事情与心中想象。",
  ],
  [
    "太阳",
    Sun,
    "清晰",
    "分享一件让你感到愉快的进展。",
    "不必让每一天都显得积极。",
  ],
  [
    "审判",
    Flag,
    "复盘",
    "回看过去，承认自己已经学会的东西。",
    "把苛责改写为具体的改进计划。",
  ],
  [
    "世界",
    Globe,
    "完成",
    "庆祝一次收尾，再出发。",
    "完成那件只剩最后一步的小事。",
  ],
];
const random = (n) => Math.floor(Math.random() * n);
function shuffle() {
  const a = arcana.map((_, i) => ({ i, flip: random(2) }));
  for (let i = a.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const positions = ["过去", "当下", "启示"];
function Tarot({ produce, r }) {
  const [deck, reset] = useState(shuffle),
    [cards, pick] = useState([]),
    [question, set] = useState("");
  function draw(n) {
    if (cards.length === 3 || cards.includes(n)) return;
    const a = [...cards, n];
    pick(a);
    if (a.length === 3) {
      const hand = a.map((i) => deck[i]);
      const lines = hand.map(
        ({ i, flip }, idx) =>
          positions[idx] +
          " · " +
          arcana[i][0] +
          (flip ? "逆位" : "正位") +
          "\n" +
          arcana[i][3 + flip],
      );
      produce({
        hand,
        question,
        title: hand.map((c) => arcana[c.i][0]).join(" · "),
        text: (question ? question + "\n\n" : "") + lines.join("\n\n"),
      });
    }
  }
  if (r)
    return (
      <div className="panel spread">
        {r.question && <p className="question">{r.question}</p>}
        <div className="thirds">
          {r.hand.map(({ i, flip }, idx) => {
            const [name, Icon, keyword] = arcana[i];
            return (
              <div
                className="reveal"
                key={i}
                style={{ animationDelay: idx * 0.15 + "s" }}
              >
                <h4>{positions[idx]}</h4>
                <div className={"face " + (flip ? "inverted" : "")}>
                  <small>{i}</small>
                  <Icon />
                  <span>{keyword}</span>
                </div>
                <h3>{name}</h3>
                <small>
                  {flip ? "逆位" : "正位"} · {keyword}
                </small>
                <p>{arcana[i][3 + flip]}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  return (
    <div className="panel deck">
      <input
        value={question}
        onChange={(e) => set(e.target.value)}
        placeholder="写下想探索的问题（可选）"
        maxLength={120}
      />
      <div className="row slots">
        {positions.map((t, i) => (
          <div key={t}>
            {cards.length > i ? (
              <svg viewBox="-28 -46 56 92" fill="none">
                <CardBack />
              </svg>
            ) : (
              t
            )}
          </div>
        ))}
      </div>
      <h3>
        选出第{"一二三"[cards.length]}张牌 · {positions[cards.length]}
      </h3>
      <p>从 22 张大阿尔卡那中选择三张，全部选完后翻牌。</p>
      <div className="deckgrid">
        {deck.map((v, i) => (
          <button
            key={i}
            disabled={cards.includes(i)}
            aria-label={"抽取第" + (i + 1) + "张"}
            onClick={() => draw(i)}
          >
            <svg viewBox="-28 -46 56 92" fill="none">
              <CardBack />
            </svg>
          </button>
        ))}
      </div>
      <button
        className="muted"
        onClick={() => {
          pick([]);
          reset(shuffle());
        }}
      >
        <RefreshCcw size={16} />
        重新洗牌
      </button>
    </div>
  );
}
// Lower trigram first, with the bottom line as bit 0.
const trigram = [7, 3, 5, 1, 6, 2, 4, 0];
const names = [
  "乾 履 同人 无妄 姤 讼 遁 否",
  "夬 兑 革 随 大过 困 咸 萃",
  "大有 睽 离 噬嗑 鼎 未济 旅 晋",
  "大壮 归妹 丰 震 恒 解 小过 豫",
  "小畜 中孚 家人 益 巽 涣 渐 观",
  "需 节 既济 屯 井 坎 蹇 比",
  "大畜 损 贲 颐 蛊 蒙 艮 剥",
  "泰 临 明夷 复 升 师 谦 坤",
].map((s) => s.split(" "));
function hex(lines, changing) {
  const bits = lines.map((v) =>
    changing && (v === 6 || v === 9) ? 1 - (v % 2) : v % 2,
  );
  const at = (i) =>
    trigram.indexOf(bits[i] + bits[i + 1] * 2 + bits[i + 2] * 4);
  const hi = at(3),
    lo = at(0),
    nature = "天泽火雷风水山地";
  const themes = [
    "主动",
    "交流",
    "看清",
    "行动",
    "适应",
    "审慎",
    "停顿",
    "承接",
  ];
  return {
    bits,
    name: names[hi][lo],
    label: "上" + nature[hi] + "下" + nature[lo],
    theme: themes[hi] + "与" + themes[lo],
  };
}
function Hex({ v, label }) {
  return (
    <div className="hex">
      <small>{label}</small>
      <div>
        {v.bits
          .slice()
          .reverse()
          .map((b, i) => (
            <i className={b ? "yang" : ""} key={i} />
          ))}
      </div>
      <h3>{v.name}</h3>
      <p>
        {v.label} · {v.theme}
      </p>
    </div>
  );
}
function Yao({ r, produce }) {
  const [coins, set] = useState([3, 2, 3]),
    [lines, add] = useState([]),
    [busy, wait] = useState(false),
    timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function toss(all) {
    if (busy) return;
    wait(true);
    const one = (prev) => {
      const a = Array.from({ length: 3 }, () => 2 + random(2));
      const next = [...prev, a[0] + a[1] + a[2]];
      set(a);
      add(next);
      if (next.length === 6) {
        const base = hex(next, false),
          other = hex(next, true),
          move =
            next
              .flatMap((n, i) =>
                [6, 9].includes(n) ? ["初二三四五上"[i] + "爻"] : [],
              )
              .join("、") || "无变爻";
        produce({
          base,
          other,
          move,
          title: base.name + " 之 " + other.name,
          text:
            "自下而上 " +
            next.join("、") +
            "\n本卦 " +
            base.name +
            " · " +
            base.label +
            " · " +
            base.theme +
            "\n变爻 " +
            move +
            "\n之卦 " +
            other.name +
            " · " +
            other.label +
            " · " +
            other.theme,
        });
      } else if (all) {
        timer.current = setTimeout(() => one(next), 420);
        return;
      }
      wait(false);
    };
    timer.current = setTimeout(() => one(lines), all ? 420 : 710);
  }
  if (r)
    return (
      <div className="panel narrow center">
        <div className="pair">
          <Hex v={r.base} label="本卦" />
          <Hex v={r.other} label="之卦" />
        </div>
        <h4>{r.move}</h4>
        <p>
          从「{r.base.theme}」到「{r.other.theme}
          」，哪一种态度更值得你此刻尝试？
        </p>
        <small>{r.text.split("\n")[0]}</small>
      </div>
    );
  return (
    <div className="panel narrow center">
      <p>静心想一个问题，由下往上投掷六次。</p>
      <div className="row coins">
        {coins.map((v, i) => (
          <div key={i} className={busy ? "rolling" : ""}>
            <b>{v === 3 ? "阳" : "阴"}</b>
          </div>
        ))}
      </div>
      <h3>已成 {lines.length} / 6 爻</h3>
      <div className="partial">
        {lines.map((n, i) => (
          <div key={i}>
            <span>{"初二三四五上"[i]}爻</span>
            <i className={n % 2 ? "yang" : ""} />
            {["老阴", "少阳", "少阴", "老阳"][n - 6]} {n}
          </div>
        ))}
      </div>
      <div className="buttons">
        <button disabled={busy} className="solid" onClick={() => toss(false)}>
          投掷铜钱
        </button>
        <button className="ghost" disabled={busy} onClick={() => toss(true)}>
          自动成卦
        </button>
      </div>
      <small>每枚铜钱阳面记 3，阴面记 2。六与九为动爻，翻转后得之卦。</small>
    </div>
  );
}
const signs = [
  [
    "听松",
    "山风吹过千重翠，且听松声缓缓来。",
    "留出十分钟，不带耳机走一段路。",
  ],
  [
    "溪桥",
    "小桥半隐烟波里，一步行来一步明。",
    "从最容易的一步开始，做完再想下一步。",
  ],
  ["见山", "云开不必催风起，独坐窗前也见山。", "给一件尚未确定的事留点时间。"],
  [
    "照水",
    "莫向长河寻旧影，今朝波上有新光。",
    "重读一篇旧笔记，写下今天不同的看法。",
  ],
  [
    "归舟",
    "一叶归舟收暮色，万家灯火入清江。",
    "结束忙碌后，给想念的人发一条消息。",
  ],
  [
    "新芽",
    "旧枝经雨苔痕润，一点新芽悄探春。",
    "挑一个久未触碰的兴趣，重新花点时间。",
  ],
  [
    "听雨",
    "落雨无心敲竹叶，一声一响自成诗。",
    "今天试着把一件平常小事写成两行字。",
  ],
  [
    "望远",
    "高台一望千峰小，脚下还须仔细行。",
    "检查一次近期计划，确认下一步所需的条件。",
  ],
  [
    "留白",
    "满纸山川留一角，恰容明月照归人。",
    "从今天的清单上划掉一件不必要的事。",
  ],
  [
    "星河",
    "星河未落天将晓，且把微光照此身。",
    "想一个你曾经觉得困难、如今已经熟悉的技能。",
  ],
  [
    "渡口",
    "两岸青山同一水，隔江亦可共春风。",
    "试着听完一种不同意见，再表达自己的判断。",
  ],
  [
    "拂尘",
    "拂去案头三寸雪，梅花一朵入书来。",
    "整理那张堆满杂物的桌子，给新念头腾个位置。",
  ],
];
function Sign({ r, produce }) {
  const [busy, wait] = useState(false),
    timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function draw() {
    wait(true);
    const day = ymd();
    let id = 0;
    for (const ch of day) id = (id * 31 + ch.charCodeAt(0)) % signs.length;
    const [title, line, hint] = signs[id];
    timer.current = setTimeout(
      () =>
        produce({
          title: day + " · " + title,
          day,
          line,
          hint,
          num: id + 1,
          word: title,
          text: day + "　" + title + "\n" + line + "\n" + hint,
        }),
      1050,
    );
  }
  return (
    <div className="panel narrow center">
      {r ? (
        <div className="fortune">
          <small>
            {r.day}　·　第 {r.num} 签
          </small>
          <h2>{r.word}</h2>
          <h3>
            {r.line.split("，")[0]}
            <br />
            {r.line.split("，")[1]}
          </h3>
          <p>{r.hint}</p>
        </div>
      ) : (
        <>
          <div className={"jar " + (busy ? "shake" : "")}>
            {Array.from({ length: 11 }, (_, i) => (
              <i
                key={i}
                style={{
                  transform: "rotate(" + (i - 5) * 4 + "deg)",
                  height: 152 + (i % 3) * 13,
                }}
              />
            ))}
            <div>玄枢</div>
          </div>
          <p>心中默念一个愿望，摇一支今日签。</p>
          <button className="solid" disabled={busy} onClick={draw}>
            <ScrollText />
            {busy ? "摇签中…" : "摇签"}
          </button>
        </>
      )}
      <small>原创签诗 · 按本地日期每日一签，同日结果相同</small>
    </div>
  );
}
const symbols = [
  ["水|海|河|雨|湖", "水", "流动与变化", "画面里水是平静还是湍急？"],
  ["追|跑|逃", "追逐", "距离与压力", "最近有什么事让你想加快脚步？"],
  ["飞|天空|翅膀", "飞翔", "自由与视野", "你最想从哪种限制中暂时抽离？"],
  ["坠|掉落|摔", "失重", "失去掌控", "最近是否有事脱离了预期？"],
  ["家|房|屋|门", "房屋", "归属与边界", "梦里的房间让你安心吗？"],
  ["猫|狗|蛇|动物|鸟", "动物", "本能与陪伴", "它靠近你时，你想迎接还是退后？"],
  ["考试|学校|上课", "校园", "成长与评价", "你在用谁的标准给自己打分？"],
  ["路|车|船|旅行", "旅程", "方向与选择", "目的地和同行者，哪一个更重要？"],
  ["月|星|夜", "夜色", "未知与期待", "黑暗中哪一处光让你印象最深？"],
  ["花|树|森林", "草木", "生长与时间", "你最近在耐心等待什么？"],
];
function Dream({ r, produce }) {
  const [dream, set] = useState(""),
    [mood, feel] = useState("好奇");
  function run(e) {
    e.preventDefault();
    let hits = symbols.filter(([s]) => new RegExp(s).test(dream)).slice(0, 4);
    if (!hits.length)
      hits = [
        [
          "",
          "梦的片段",
          "未命名的感受",
          "醒来后首先想起的细节是什么？它让你想到哪段经历？",
        ],
      ];
    const title = hits.map((h) => h[1]).join(" · ");
    produce({
      title,
      hits,
      mood,
      dream,
      text:
        "梦境记录　" +
        dream +
        "\n醒后感受　" +
        mood +
        "\n" +
        hits.map((h) => h.slice(1).join(" · ")).join("\n"),
    });
  }
  if (r)
    return (
      <div className="panel narrow">
        <p className="pre">{r.dream}</p>
        <h4>醒来时 · {r.mood}</h4>
        {r.hits.map((h) => (
          <div className="tile" key={h[1]}>
            <h3>
              {h[1]} · {h[2]}
            </h3>
            <p>{h[3]}</p>
          </div>
        ))}
        <small>根据关键词提供联想练习，梦境没有固定答案。</small>
      </div>
    );
  return (
    <form className="form panel narrow" onSubmit={run}>
      <div className="formhead">
        <Art id="dream" />
        <h3>昨夜，你梦见了什么？</h3>
      </div>
      <textarea
        placeholder="我梦见自己在海面上飞翔…"
        maxLength={2000}
        value={dream}
        rows="5"
        onChange={(e) => set(e.target.value)}
      />
      <label>
        醒来时的心情
        <select value={mood} onChange={(e) => feel(e.target.value)}>
          {["好奇", "喜悦", "平静", "紧张", "迷茫", "难过"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <button className="solid" disabled={!dream.trim()}>
        探索意象
      </button>
    </form>
  );
}
export function Oracle({ kind, report, produce }) {
  const C = { dream: Dream, tarot: Tarot, sign: Sign, liuyao: Yao }[kind];
  return (
    <div className="stack results">
      {report && (
        <div className="row">
          <strong className="gold">{report.title}</strong>
          {kind !== "sign" && (
            <button className="end muted" onClick={() => produce(null)}>
              <RefreshCcw size={16} />
              再试一次
            </button>
          )}
        </div>
      )}
      <C key={report?.id || "start"} r={report} produce={produce} />
    </div>
  );
}
