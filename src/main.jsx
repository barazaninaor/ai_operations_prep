import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { CLASSES, TERMS, classify } from "./data.js";
import { DRILLS } from "./drills.js";
import { EXAMS } from "./exams.js";
import * as E from "./engine.js";
import { C, open } from "./content.js";
import { Gate } from "./gate.jsx";
import { Exams } from "./exam.jsx";
import { Copy, Input, Select, useSaved } from "./ui.jsx";
import "./styles.css";

function Plan() {
  const [d, set] = useSaved("plan", {});
  const all = C.PLAN.flatMap(([, , t], i) => t.map((_, j) => i + "." + j)), n = all.filter((k) => d[k]).length, sum = C.TIME.reduce((s, t) => s + t[1], 0);
  return <><h1>חמישה ימים עד הראיון</h1><p className="lead">המבדק הוא החלק שאפשר להשתפר בו הכי מהר, ולכן הוא מקבל את רוב הזמן. בוצעו {n} מתוך {all.length} משימות.</p>
    <div className="days">{C.PLAN.map(([day, t, items], i) => <section key={day}><h2>{day}</h2><h3>{t}</h3>{items.map((x, j) => <label className="chk" key={x}><input type="checkbox" checked={!!d[i + "." + j]} onChange={(e) => set({ ...d, [i + "." + j]: e.target.checked })} /><span>{x}</span></label>)}</section>)}</div>
    <p className="note">התוכנית מניחה שהראיון ביום רביעי, 30/12/2026.</p>
    <section><h2>חלוקת {sum} דקות במבדק</h2>{C.TIME.map(([t, m]) => <div className="meter" key={t}><span>{t}</span><i><b style={{ width: (m / 32) * 100 + "%" }} /></i><span>{m} דק׳</span></div>)}</section>
    <section><h2>רשימת המלכודות</h2><ul className="cols">{C.TRAPS.map((t) => <li key={t}>{t}</li>)}</ul></section></>;
}
function Company() {
  const c = C.COMPANY;
  return <><h1>{C.TITLE}</h1><p className="lead">מה הם אומרים על עצמם, ומה זה אומר על התפקיד שלך.</p>
    <dl className="facts">{c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <div className="cols2">{c.parts.map(([t, x]) => <section key={t}><h2>{t}</h2><p>{x}</p></section>)}</div>
    <section className="red"><h2>מה זה אומר על התפקיד</h2>{c.so.map(([t, x]) => <div key={t}><h3>{t}</h3><p>{x}</p></div>)}</section>
    <section><h2>האנשים</h2><div className="cols2">{c.people.map(([n, r, x]) => <div key={n}><h3>{n}</h3><p><b>{r}.</b> {x}</p></div>)}</div><p className="note">{c.note}</p></section></>;
}
const Fit = () => <><h1>התאמה לתפקיד</h1><p className="lead">כל דרישה במודעה מול מה שיש לך, ומה לעשות עם זה בראיון.</p>
  <div className="fit">{C.FIT.map(([t, h, s, d]) => <article key={t}><h2>{t}</h2><p>{h}</p><p><span className={"lvl " + (s === "פער" ? "gap" : s === "בינוני" ? "mid" : "")}>{s}</span> {d}</p></article>)}</div>
  <section><h2>לבדוק בקורות החיים לפני הראיון</h2><ul>{C.CV.map((x) => <li key={x}>{x}</li>)}</ul></section></>;
function Pitch() {
  const [l, set] = useState("he");
  return <><h1>ההצגה העצמית</h1><p className="lead">כ-75 שניות. הווה, עבר, עתיד. לזכור את המבנה ולא את המילים.</p>
    <div className="seg" role="group" aria-label="שפה"><button aria-pressed={l === "he"} onClick={() => set("he")}>עברית</button><button aria-pressed={l === "en"} onClick={() => set("en")}>English</button></div>
    <p className="speech pre" dir={l === "he" ? "rtl" : "ltr"}>{C.PITCH[l]}</p><Copy text={C.PITCH[l]} />
    <section><h2>מה להראות אם מבקשים הדגמה</h2>{C.DEMO.map(([n, u, t]) => <div key={n}><h3><a href={u} target="_blank" rel="noreferrer">{n}</a></h3><p>{t}</p></div>)}
      <p className="warn">{C.DEMOWARN}</p></section>
    <section><h2>שאלות שלך אליהם</h2><p>לבחור שתיים או שלוש.</p><ul>{C.ASK.map((q) => <li key={q}>{q}</li>)}</ul></section></>;
}
function Salary() {
  const S = C.SALARY, [v, set] = useSaved("salary", { base: "", fund: "", food: "", bonus: "", min: "" }), [open, setOpen] = useState({});
  const n = (k) => E.num(v[k]) || 0, base = n("base"), total = base * (1 + n("fund") / 100) + n("food") + n("bonus") / 12, gap = total - S.ask;
  const F = (k, label, hint) => <Input label={label} hint={hint} inputMode="decimal" dir="ltr" value={v[k]} onChange={(x) => set({ ...v, [k]: x })} />;
  return <><h1>דיון שכר</h1><p className="lead">{S.lead}</p>
    <section><h2>התשובה המומלצת</h2><p className="speech pre">{S.speech}</p><Copy text={S.speech} /><p className="warn">{S.after}</p></section>
    <section><h2>מה שיניתי בתשובה שלך, ולמה</h2><div className="fit">{S.edits.map(([q, h, d]) => <article key={q}><h3>{q}</h3><p><b>מה שומעים:</b> {h}</p><p><b>מה עושים:</b> {d}</p></article>)}</div></section>
    <section><h2>כשמנסים להוריד</h2><p>לענות בקול לפני שפותחים.</p>{S.replies.map(([q, a, why]) => <article className="qa" key={q}><h3><button className="q" aria-expanded={!!open[q]} onClick={() => setOpen({ ...open, [q]: !open[q] })}>{q}</button></h3>{open[q] && <><p>{a}</p><p className="note">{why}</p></>}</article>)}</section>
    <section><h2>איך להתנהל</h2><div className="cols2">{S.steps.map(([t, x]) => <div key={t}><h3>{t}</h3><p>{x}</p></div>)}</div></section>
    <section><h2>כמה ההצעה שווה באמת</h2><p>שתי הצעות עם אותו שכר יכולות להיות שונות מאוד. הנתונים נשמרים רק בדפדפן הזה.</p>
      <div className="grid">{F("base", "שכר ברוטו לחודש, ש״ח")}{F("fund", "קרן השתלמות, הפרשת מעסיק, %", "אם אין, להשאיר ריק")}{F("food", "ארוחות ונסיעות לחודש, ש״ח", "רק מה שמעבר לחובה בחוק")}{F("bonus", "בונוס שנתי, ש״ח", "רק אם הוא כתוב בחוזה")}{F("min", "המינימום שלי, ש״ח", "שכר ברוטו. לא לומר לאף אחד")}</div>
      <div aria-live="polite">{base > 0 && <p><b>שווי חודשי: {E.fmt(total, 0)} ש״ח.</b> {gap === 0 ? "בדיוק מה שביקשת." : `${E.fmt(Math.abs(gap), 0)} ש״ח ${gap > 0 ? "יותר" : "פחות"} מ-${E.fmt(S.ask, 0)} שביקשת.`}{n("min") > 0 && (base >= n("min") ? " השכר עומד במינימום שקבעת." : " השכר נמוך מהמינימום שקבעת.")}</p>}</div>
      <p className="note">חישוב לפני מס. קרן השתלמות והטבות לא ממוסות כמו שכר, ולכן זו השוואה גסה.</p></section></>;
}
function Questions() {
  const groups = ["הכול", ...new Set(C.QA.map((q) => q[3]))], [g, set] = useState("הכול"), [open, setOpen] = useState({}), [ok, setOk] = useSaved("qa", {});
  const list = C.QA.filter((q) => g === "הכול" || q[3] === g);
  return <><h1>שאלות ותשובות</h1><p className="lead">לענות בקול לפני שפותחים. התשובות הן טיוטה מהניסיון שלך: כל מה שלא מדויק, לתקן. בטוח ב-{C.QA.filter((q) => ok[q[0]]).length} מתוך {C.QA.length}.</p>
    <div className="seg" role="group" aria-label="סינון">{groups.map((x) => <button key={x} aria-pressed={g === x} onClick={() => set(x)}>{x}</button>)}</div>
    {list.map(([q, a, why]) => <article className="qa" key={q}><h2><button className="q" aria-expanded={!!open[q]} onClick={() => setOpen({ ...open, [q]: !open[q] })}>{q}</button></h2>
      {open[q] && <><p>{a}</p><p className="note">{why}</p><label className="chk"><input type="checkbox" checked={!!ok[q]} onChange={(e) => setOk({ ...ok, [q]: e.target.checked })} />אני בטוח בתשובה שלי</label></>}</article>)}</>;
}
const Study = () => <><h1>חומר הלימוד</h1><p className="lead">כל מה שמופיע במסמך ההכנה, מקוצר למה שצריך לזכור. לתרגול חישוב: <a href={C.CALC} target="_blank" rel="noreferrer">אתר המחשבונים</a>.</p>
  {C.LESSONS.map(([t, x]) => <section key={t}><h2>{t}</h2><div className="cols2">{x.map(([h, p]) => <div key={h}><h3>{h}</h3><p>{p}</p></div>)}</div></section>)}</>;

function Drills() {
  const [k, setK] = useState("all"), pick = (k) => { const d = k === "all" ? DRILLS[Math.floor(Math.random() * DRILLS.length)] : DRILLS.find((x) => x.name === k); return { ...d.make(), name: d.name }; };
  const [q, setQ] = useState(() => pick("all")), [v, setV] = useState(""), [res, setRes] = useState(null), [s, setS] = useSaved("drills", { ok: 0, n: 0 });
  const next = (kk = k) => { setQ(pick(kk)); setV(""); setRes(null); };
  const check = (e) => { e.preventDefault(); if (res !== null) return next(); if (!v.trim()) return;
    const ok = typeof q.a === "string" ? E.date(v) === E.date(q.a) : Math.abs(E.num(v) - q.a) <= q.tol; setRes(ok); setS({ ok: s.ok + ok, n: s.n + 1 }); };
  return <><h1>תרגילים קצרים</h1><p className="lead">מספרים חדשים בכל פעם. עד עכשיו {s.ok} נכונות מתוך {s.n}.</p>
    <div className="grid"><Select label="נושא" value={k} onChange={(x) => { setK(x); next(x); }} options={[["all", "מעורב"], ...DRILLS.map((d) => [d.name, d.name])]} /></div>
    <form className="drill" onSubmit={check}><h2>{q.name}</h2><p className="ask">{q.q}</p><Input id="drill" label={"התשובה" + (q.unit ? `, ${q.unit}` : "")} value={v} onChange={setV} readOnly={res !== null} autoComplete="off" />
      <div aria-live="polite">{res !== null && <p><b className={res ? "yes" : "no"}>{res ? "נכון." : `לא. התשובה: ${typeof q.a === "string" ? q.a : E.fmt(q.a)}.`}</b> {q.why}</p>}</div>
      <button>{res === null ? "בדיקה" : "התרגיל הבא"}</button> {res === null && <button type="button" className="ghost" onClick={() => next()}>דילוג</button>}</form></>;
}
const ITEMS = [...new Map([...EXAMS.flatMap((x) => x.cls), ...["VanEck Gold Miners ETF", "Investment Grade Corporate Bond ETF", "Silver Trust", "Preferred Stock 6% Series B", "Ethereum ETF", "Reverse Convertible on Nvidia", "Infrastructure Fund II L.P.", "Nasdaq 100 UCITS ETF", "קרן כספית שקלית", "תל בונד 60", "Volkswagen International Finance 3.5% 2030"].map((n) => { const c = classify(n); return [n, c.sure === "yes" ? [c.cls] : [...new Set([c.cls, "לא ודאי"])], c.why]; })].map((c) => [c[0], c])).values()];
function Cards() {
  const [mode, setMode] = useState("terms"), [i, setI] = useState(() => Math.floor(Math.random() * TERMS.length)), [show, setShow] = useState(null), [known, setKnown] = useSaved("cards", {});
  const list = mode === "terms" ? TERMS : ITEMS, c = list[i % list.length];
  const go = (skip) => { let j = i, t = 0; do { j = Math.floor(Math.random() * list.length); } while ((j === i || (mode === "terms" && { ...known, ...skip }[list[j][0]])) && ++t < 200); setI(j); setShow(null); };
  return <><h1>כרטיסים</h1><p className="lead">מונחים באנגלית וסיווג נכסים. מונחים שסימנת כידועים לא חוזרים ({Object.values(known).filter(Boolean).length} מתוך {TERMS.length}).</p>
    <div className="seg" role="group" aria-label="סוג כרטיס"><button aria-pressed={mode === "terms"} onClick={() => { setMode("terms"); setShow(null); }}>מונחים</button><button aria-pressed={mode === "cls"} onClick={() => { setMode("cls"); setShow(null); }}>סיווג נכסים</button></div>
    <div className="card" aria-live="polite"><h2 dir="auto">{c[0]}</h2>
      {mode === "terms" ? (show ? <><p><b>{c[1]}</b></p><p>{c[2]}</p><div className="bar"><button onClick={() => { setKnown({ ...known, [c[0]]: true }); go({ [c[0]]: true }); }}>ידעתי</button><button className="ghost" onClick={() => go()}>עוד פעם</button></div></> : <button onClick={() => setShow("x")}>הצגת התשובה</button>)
        : <><div className="bar">{CLASSES.map((k) => <button key={k} className="ghost" disabled={!!show} onClick={() => setShow(k)}>{k}</button>)}</div>{show && <><p><b className={c[1].includes(show) ? "yes" : "no"}>{c[1].includes(show) ? "נכון" : "לא נכון"}: {c[1].join(" או ")}.</b> {c[2]}</p><button onClick={() => go()}>הבא</button></>}</>}</div>
    {mode === "terms" && <button className="ghost" onClick={() => setKnown({})}>איפוס המונחים הידועים</button>}</>;
}

const NAV = [["plan", "התוכנית", Plan], ["company", "המשרד", Company], ["fit", "התאמה לתפקיד", Fit], ["pitch", "הצגה עצמית", Pitch], ["questions", "שאלות ותשובות", Questions], ["salary", "דיון שכר", Salary], ["study", "חומר הלימוד", Study], ["exams", "מבדקים", Exams], ["drills", "תרגילים", Drills], ["cards", "כרטיסים", Cards]];
const at = () => NAV.find(([k]) => k === location.hash.slice(1)) || NAV[0];
function App() {
  const [p, set] = useState(at), Page = p[2];
  useEffect(() => { const f = () => set(at()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { document.querySelector("nav [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" }); scrollTo(0, 0); }, [p]);
  return <><nav aria-label="ראשי">{NAV.map(([k, t]) => <a key={k} href={"#" + k} aria-current={k === p[0] ? "page" : undefined}>{t}</a>)}<a className="ext" href={C.CALC} target="_blank" rel="noreferrer">המחשבונים</a></nav><main key={p[0]}><Page /></main></>;
}
createRoot(document.getElementById("root")).render(<StrictMode><Gate title="כניסה" open={open}><App /></Gate></StrictMode>);
