import { useEffect } from "react";
import * as E from "./engine.js";
import { ARTICLES } from "./articles.jsx";
import { QUIZZES, base, find, pickTerms, refs, shuffle } from "./quizzes.js";
import { Extra, Field, Input, useSaved } from "./ui.jsx";

// Calculations and negative numbers must read left to right inside Hebrew text
const TOK = "\\(*−?\\d(?:[\\d.,]*\\d)?%?\\)*", RUN = new RegExp(`(${TOK}(?:\\s?[×÷=−+]\\s?${TOK})+|−\\d(?:[\\d.,]*\\d)?%?)`);
const T = ({ children }) => children.split(RUN).map((s, i) => (i % 2 ? <bdi className="run" dir="ltr" key={i}>{s}</bdi> : s));
const cell = (c) => (/^[−\d.,]+$/.test(c) ? <bdi dir="ltr">{c}</bdi> : c);
const show = (x) => (typeof x.a === "string" ? x.a : E.fmt(x.a, 4).replace(/\.?0+$/, "").replace("-", "−"));

export function points(x, v, tick) {
  if (x.open) return x.c.filter((_, i) => tick?.[i]).length / x.c.length;
  if (x.o) return v === x.o[0] ? 1 : 0;
  return (typeof x.a === "string" ? E.date(v) === E.date(x.a) : Math.abs(E.num(v ?? "") - x.a) <= (x.tol ?? 0.01) + 1e-9) ? 1 : 0;
}
const NEW = (id, seen = []) => { const seed = Math.floor(Math.random() * 1e9); return { seed, v: {}, tick: {}, ...(id === "terms" && pickTerms(seen, seed)) }; };
const count = (n) => (n === 1 ? "שאלה אחת" : n + " שאלות");
const title = (id) => (id === "mix" ? "מבדק מעורב" : base(id) === "terms" ? "מבדק מושגים" : ARTICLES.find((a) => a.id === base(id)).title);
const saved = (id) => { try { return JSON.parse(localStorage.getItem("prep.quiz." + id)) || {}; } catch { return {}; } };

export function Quiz({ id }) {
  const [s, set] = useSaved("quiz." + id, NEW(id)), list = s.only || s.pick || refs(id, s.seed), random = id === "mix" || id === "terms", z = QUIZZES[base(id)], extra = id.endsWith("-extra") || !!z?.x, more = !extra && !random && refs(id + "-extra").length;
  const pts = list.map((r) => points(find(r), s.v[r], s.tick[r])), pct = Math.round((pts.reduce((a, b) => a + b, 0) / list.length) * 100);
  const wrong = list.filter((_, i) => pts[i] < 1), left = list.filter((r) => !s.v[r]?.trim()).length;
  useEffect(() => { if (s.done && !s.only && pct > (s.best ?? -1)) set((p) => ({ ...p, best: pct })); }, [s.done, s.only, s.best, pct, set]);
  const start = (only) => { set((p) => ({ ...NEW(id, p.seen), ...(only && { pick: p.pick, seen: p.seen }), best: p.best, only })); scrollTo(0, 0); };
  const i = ARTICLES.findIndex((a) => a.id === base(id)), next = i >= 0 ? ARTICLES.slice(i + 1).find((a) => !a.extra) : null, opens = list.some((r) => find(r).open);
  return <div className="art quiz"><p><a href="#exams">כל המבדקים</a>{i >= 0 && <>, נושא {i + 1} מתוך {ARTICLES.length}</>}</p><h1>{title(id)}{extra && <> <Extra /></>}</h1>
    {!s.done ? <p className="lead">{s.only ? "רק השאלות שטעית בהן. הסיבוב הזה לא משנה את הציון של הנושא." : id === "mix" ? "20 שאלות מחומר החובה, בסדר אקראי. בכל התחלה יוצא מבדק אחר." : id === "terms" ? `20 שאלות מתוך ${refs("terms-core").length}: מונחים, כותרות עמודות ותנועות. בכל מבדק חדש באות קודם שאלות שעוד לא קיבלת.` : `${count(list.length)}. לענות על הכול, ואז לבדוק.`}{extra && " לא נדרש למבדק לפי מסמך ההכנה."}</p>
      : <section className="result" aria-live="polite"><h2><bdi dir="ltr">{pct}</bdi> מתוך 100</h2><p>{wrong.length ? `${list.length - wrong.length} מתוך ${list.length} שאלות נכונות לגמרי. ההסבר מופיע מתחת לכל שאלה.` : "הכול נכון."}{opens && " בשאלות הכתיבה סמן מה הופיע אצלך, והציון יתעדכן."}</p>
        <div className="bar">{wrong.length > 0 && <button onClick={() => start(wrong)}>לתרגל רק את הטעויות</button>}<button className="ghost" onClick={() => start()}>{random ? "מבדק חדש" : "להתחיל מחדש"}</button></div></section>}
    {z?.intro && list.some((r) => find(r).k) && <section><p>{z.intro}</p>{z.tables.map((t) => <div key={t.title}><h2>{t.title}</h2><div className="scroll"><table><thead><tr>{t.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{t.rows.map((r) => <tr key={r.join()}>{r.map((c, j) => <td key={j}>{cell(c)}</td>)}</tr>)}</tbody></table></div></div>)}</section>}
    <ol className="qs">{list.map((r, n) => { const x = find(r), v = s.v[r] || "", put = (val) => set((p) => ({ ...p, v: { ...p.v, [r]: val } }));
      return <li key={r}><fieldset><legend><T>{x.q}</T></legend>
        {x.line && <blockquote dir="ltr" lang="en">{x.line}</blockquote>}
        {x.o && shuffle(x.o, s.seed + n * 7919).map((o) => <label key={o} dir={x.ltr ? "ltr" : undefined} className={"chk opt" + (s.done && o === x.o[0] ? " right" : s.done && o === v ? " bad" : "")}><input type="radio" name={r} checked={v === o} disabled={s.done} onChange={() => put(o)} /><span><T>{o}</T></span></label>)}
        {"a" in x && <Input label={typeof x.a === "string" ? "תאריך, יום/חודש/שנה" : "התשובה" + (x.unit ? `, ${x.unit}` : "")} hint={x.hint} value={v} onChange={put} readOnly={s.done} autoComplete="off" />}
        {x.open && <Field label="התשובה שלך"><textarea rows={6} dir={x.ltr ? "ltr" : "auto"} value={v} readOnly={s.done} onChange={(e) => put(e.target.value)} /></Field>}
        {s.done && <div className="key">{x.open ? <><h3>תשובה לדוגמה</h3><p className="pre" dir={x.ltr ? "ltr" : undefined}>{x.open}</p><h3>סמן מה הופיע אצלך</h3>{x.c.map((c, j) => <label className="chk" key={c}><input type="checkbox" checked={!!s.tick[r]?.[j]} onChange={(e) => { const on = e.target.checked; set((p) => ({ ...p, tick: { ...p.tick, [r]: { ...p.tick[r], [j]: on } } })); }} />{c}</label>)}</>
          : <p><b className={pts[n] ? "yes" : "no"}>{pts[n] ? "נכון." : v ? "לא נכון." : "לא ענית."}</b> {!pts[n] && "a" in x && <>התשובה: <bdi dir="ltr">{show(x)}</bdi>. </>}<T>{x.w}</T></p>}
          {pts[n] < 1 && <p>{base(id) === "terms" ? <a href="#terms">לעמוד המושגים</a> : <a href={"#study/" + r.split(".")[0]}>לחזור למאמר: {title(r.split(".")[0])}</a>}</p>}</div>}
      </fieldset></li>; })}</ol>
    {!s.done && <><button onClick={() => { set((p) => ({ ...p, done: true })); scrollTo(0, 0); }}>בדיקת התשובות</button><p className="note">{left ? `נשארו ${left} שאלות בלי תשובה. שאלה ריקה נחשבת לטעות.` : "ענית על הכול."}</p></>}
    {s.done && more > 0 && <p><a href={`#exams/${id}-extra`}>עוד {count(more)} להעשרה בלבד בנושא הזה</a></p>}
    {s.done && <p className="next">{next ? <a href={"#exams/" + next.id}>המבדק הבא: {next.title}</a> : <a href="#exams">לכל המבדקים</a>}</p>}</div>;
}

export function Topics() {
  const state = (id) => { const s = saved(id); return <>{s.best != null && <b className={s.best >= 80 ? "yes" : "no"}>ציון {s.best}</b>}{s.best != null && !s.done && Object.keys(s.v).length > 0 && ", "}{!s.done && Object.keys(s.v || {}).length > 0 ? "באמצע" : s.best == null && "טרם התחלת"}</>; };
  const core = ARTICLES.filter((a) => !a.extra), best = core.map((a) => saved(a.id).best).filter((b) => b != null);
  return <section><h2>מבדק לכל נושא</h2><p>מבדק קצר אחרי כל מאמר. המספר הוא הציון הגבוה ביותר שלך, ומומלץ להגיע ל-80 לפחות. עברת {best.filter((b) => b >= 80).length} מתוך {core.length} מבדקי החובה.</p>
    <ol className="toc two">{ARTICLES.map((a) => <li key={a.id}><a href={"#exams/" + a.id}>{a.title}</a>{a.extra && <> <Extra /></>}<p>{count(refs(a.id).length)}. {state(a.id)}</p>{refs(a.id + "-extra").length > 0 && <p><a href={`#exams/${a.id}-extra`}>{count(refs(a.id + "-extra").length)} להעשרה בלבד</a></p>}</li>)}</ol>
    <p><a href="#exams/terms"><b>מבדק מושגים</b></a>: האנגלית של הבנקים, 20 שאלות בכל פעם. {state("terms")}. <a href="#exams/terms-extra">{count(refs("terms-extra").length)} להעשרה בלבד</a></p>
    <p><a href="#exams/mix"><b>מבדק מעורב</b></a>: 20 שאלות אקראיות מחומר החובה. {state("mix")}</p></section>;
}
