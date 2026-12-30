"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import { GAME_COLUMNS } from "@/data/lessons/game";
import { qid, type BlockOf } from "@/lib/lesson/types";
import { TextAnswer } from "./Question";
import { Rich } from "./Rich";
import type { WorkApi } from "./work";
import styles from "./lesson.module.css";
import { tuGoc } from "@/lib/goc-web";

type Props = { block: BlockOf<"group">; work: WorkApi };
const Face = ({ name }: { name: string }) => <Image src={tuGoc(`/minh-hoa/nv-${name}.webp`)} alt="" width={360} height={360} unoptimized />;
export function GroupBlock({ block, work }: Props) {
  if (block.tool === "mindmap") return <Mindmap block={block} work={work} />;
  if (block.tool === "roleplay") return <Council block={block} work={work} />;
  return <Arena block={block} work={work} />;
}

/* ---------- Bản đồ tư duy: mỗi ý gồm ứng dụng và cơ chế ---------- */
const BRANCHES = [
  { id: "yhoc", face: "y-hoc", name: "Y học", start: "Ví dụ: chữa ung thư, chụp PET", hint: "tia γ phá huỷ DNA của tế bào ung thư", limit: "có thể ảnh hưởng tế bào lành" },
  { id: "nongnghiep", face: "nong-nghiep", name: "Nông nghiệp, thực phẩm", start: "Ví dụ: chiếu xạ bảo quản trái cây", hint: "tia γ diệt vi khuẩn, nấm mốc", limit: "có thể đổi màu, mùi vị" },
  { id: "congnghiep", face: "cong-nghiep", name: "Công nghiệp", start: "Ví dụ: soi mối hàn, đo độ dày", hint: "tia đi qua chỗ dày bị yếu nhiều hơn", limit: "phải che chắn, giữ khoảng cách" },
] as const;
function Mindmap({ block, work }: Props) {
  const list = (id: string) => (work.last[qid(block.id, id)] ?? "").split("\n").filter(Boolean).map(line => { const [use, how, limit = ""] = line.split(" | "); return { use, how, limit }; });
  const save = (id: string, items: Idea[]) => {
    const text = items.map(i => [i.use, i.how, i.limit].filter(Boolean).join(" | ")).join("\n");
    const enough = BRANCHES.every(b => (b.id === id ? items : list(b.id)).length >= 2);
    work.commit({ [qid(block.id, id)]: text, ...(enough ? { [qid(block.id, "xong")]: "1" } : {}) });
  };
  return <div className={styles.map}>
    <p className={styles.mapCore}>Phóng xạ trong đời sống</p>
    <div className={styles.mapBranches}>
      {BRANCHES.map(branch => <section key={branch.id}>
        <h3><Face name={branch.face} />{branch.name}</h3>
        <ul>{list(branch.id).map((item, index) => <li key={`${item.use}-${index}`}><b>{item.use}</b><span>vì {item.how}{item.limit && `. Hạn chế, an toàn: ${item.limit}`}</span>
          <button type="button" aria-label={`Xoá ý ${item.use}`} onClick={() => save(branch.id, list(branch.id).filter((_, i) => i !== index))}>Xoá</button></li>)}</ul>
        <AddIdea start={branch.start} hint={branch.hint} limit={branch.limit} onAdd={idea => save(branch.id, [...list(branch.id), idea])} />
      </section>)}
    </div>
    <p className={styles.hint} role="status">{BRANCHES.every(b => list(b.id).length >= 2) ? "Mỗi nhánh đã có ít nhất hai ý. Kiểm tra lại: mỗi nhánh nên có một ý ghi hạn chế. Rồi nhóm trình bày." : "Mỗi nhánh cần ít nhất hai ý, ý nào cũng phải ghi cơ chế."}</p>
  </div>;
}
type Idea = { use: string; how: string; limit: string };
function AddIdea({ start, hint, limit, onAdd }: { start: string; hint: string; limit: string; onAdd: (idea: Idea) => void }) {
  const id = useId();
  const [use, setUse] = useState(""), [how, setHow] = useState(""), [care, setCare] = useState("");
  const clean = (text: string) => text.replace(/[\n|]/g, " ").trim().slice(0, 120);
  return <form className={styles.idea} onSubmit={event => { event.preventDefault(); if (clean(use) && clean(how)) { onAdd({ use: clean(use), how: clean(how), limit: clean(care) }); setUse(""); setHow(""); setCare(""); } }}>
    <label htmlFor={`${id}-u`}>Ứng dụng</label><input id={`${id}-u`} value={use} maxLength={120} placeholder={start} onChange={e => setUse(e.target.value)} />
    <label htmlFor={`${id}-h`}>Cơ chế</label><input id={`${id}-h`} value={how} maxLength={120} placeholder={hint} onChange={e => setHow(e.target.value)} />
    <label htmlFor={`${id}-l`}>Hạn chế, an toàn</label><input id={`${id}-l`} value={care} maxLength={120} placeholder={limit} onChange={e => setCare(e.target.value)} />
    <button type="submit" className={styles.quiet} disabled={!clean(use) || !clean(how)}>Thêm ý</button>
  </form>;
}

/* ---------- Hội đồng: bốn vai theo hd.docx ---------- */
const ROLES = [
  { id: "khoahoc", face: "khoa-hoc", name: "Nhà khoa học", ask: "Giải thích phản ứng phân hạch toả năng lượng vì sao, và nhà máy giữ phản ứng ổn định bằng cách nào.", check: "So 1 kg uranium-235 với khoảng 2 700 tấn than (bài 22). Nói rõ con số này tính cho phân hạch hoàn toàn." },
  { id: "nguoidan", face: "nguoi-dan", name: "Người dân địa phương", ask: "Nêu điều khiến gia đình lo nhất, và thông tin nào cần được công khai để yên tâm.", check: "Phân biệt chiếu xạ với nhiễm xạ. Hỏi về phương án sơ tán, trạm đo phóng xạ, nguồn nước." },
  { id: "kinhte", face: "kinh-te", name: "Chuyên gia kinh tế", ask: "Cân nhắc chi phí xây dựng, thời gian xây, giá nhiên liệu và độ ổn định của nguồn điện.", check: "Số liệu chi phí phải ghi nguồn và năm. Không có nguồn thì ghi “cần kiểm chứng”." },
  { id: "moitruong", face: "moi-truong", name: "Nhà môi trường", ask: "So phát thải khi vận hành với điện than, và nêu vấn đề nước làm mát, chất thải phóng xạ.", check: "Dùng chu kì bán rã để nói vì sao có chất thải phải cất giữ rất lâu." },
] as const;
const COUNCIL = [
  { id: "quandiem", label: "Quan điểm của nhóm, một câu", hint: "Đồng ý, phản đối, hoặc đồng ý kèm điều kiện." },
  { id: "nangluong", label: "Căn cứ từ kiến thức về năng lượng liên kết", hint: "" },
  { id: "antoan", label: "Căn cứ từ kiến thức về an toàn hạt nhân", hint: "" },
  { id: "phanbien", label: "Câu phản biện nhóm nhận được và câu trả lời của nhóm", hint: "Ghi sau khi tranh luận." },
] as const;
function Council({ block, work }: Props) {
  const roleId = work.last[qid(block.id, "vai")], role = ROLES.find(r => r.id === roleId);
  const filled = role && COUNCIL.every(f => (work.last[qid(block.id, f.id)] ?? "").trim());
  useEffect(() => { if (filled && work.last[qid(block.id, "xong")] === undefined) work.commit({ [qid(block.id, "xong")]: "1" }); }, [filled, work, block.id]);
  return <div>
    <div className={styles.roles} role="group" aria-label="Vai của nhóm">
      {ROLES.map(r => <button key={r.id} type="button" aria-pressed={roleId === r.id} onClick={() => work.type(qid(block.id, "vai"), r.id)}><Face name={r.face} />{r.name}</button>)}
    </div>
    {!role && <p className={styles.hint}>Chọn vai của nhóm để nhận nhiệm vụ.</p>}
    {role && <>
      <div className={styles.brief}><p><b>Nhiệm vụ.</b> {role.ask}</p><p><b>Cần kiểm tra.</b> {role.check}</p></div>
      {COUNCIL.map(f => <TextAnswer key={f.id} label={f.label} hint={f.hint || undefined} rows={2} value={work.last[qid(block.id, f.id)] ?? ""}
        onType={v => work.type(qid(block.id, f.id), v)} onSettle={() => work.settle(qid(block.id, f.id))} />)}
      <Timer />
    </>}
  </div>;
}
function Timer() {
  const [left, setLeft] = useState(120), [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => setLeft(s => { if (s <= 1) { setOn(false); return 0; } return s - 1; }), 1000);
    return () => clearInterval(timer);
  }, [on]);
  return <div className={styles.timer}><b role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</b>
    <button type="button" className={styles.quiet} onClick={() => { if (left === 0) setLeft(120); setOn(!on); }}>{on ? "Dừng" : left === 0 ? "Lượt mới" : "Bấm giờ lượt nói"}</button>
    <button type="button" className={styles.quiet} onClick={() => { setOn(false); setLeft(120); }}>Đặt lại 2 phút</button></div>;
}

/* ---------- Đấu trường: 2–4 đội, một máy chiếu ---------- */
const TEAM_NAMES = ["Alpha", "Beta", "Gamma", "Neutron"];
function Arena({ block, work }: Props) {
  const [teams, setTeams] = useState(2);
  const [scores, setScores] = useState([0, 0, 0, 0]);
  const [turn, setTurn] = useState(0);
  const [used, setUsed] = useState<Record<string, number>>({});
  const [cell, setCell] = useState<{ column: number; index: number } | null>(null);
  const [tried, setTried] = useState<{ team: number; option: number }[]>([]);
  const question = cell && GAME_COLUMNS[cell.column].cells[cell.index];
  const solved = question && tried.some(t => t.option === question.answer);
  const over = question && (solved || tried.length >= Math.min(2, teams));
  const answering = tried.length === 0 ? turn : (turn + 1) % teams;
  const total = GAME_COLUMNS.reduce((n, c) => n + c.cells.length, 0);
  function answer(option: number) {
    if (!question || over) return;
    const right = option === question.answer, points = tried.length === 0 ? question.points : question.points / 2;
    setTried(t => [...t, { team: answering, option }]);
    if (right) setScores(s => s.map((v, i) => i === answering ? v + points : v));
  }
  function close() {
    if (!question) return;
    const next = { ...used, [question.id]: solved ? tried.at(-1)!.team : -1 };
    setUsed(next); setCell(null); setTried([]); setTurn(t => (t + 1) % teams);
    if (Object.keys(next).length >= 6) work.commit({ [qid(block.id, "xong")]: "1", [qid(block.id, "diem")]: scores.slice(0, teams).map((s, i) => `${TEAM_NAMES[i]} ${s}`).join(", ") });
  }
  return <div className={styles.arena}>
    <div className={styles.teams}>
      {Array.from({ length: teams }, (_, i) => { const mine = i === (!question ? turn : over ? tried[tried.length - 1].team : answering); return <div key={i} data-team={i} data-turn={mine}><Face name={`doi-${TEAM_NAMES[i].toLowerCase()}`} /><p><span>Đội {TEAM_NAMES[i]}</span><b>{scores[i]}</b></p></div>; })}
    </div>
    {Object.keys(used).length === 0 && !question && <div className={styles.howmany} role="group" aria-label="Số đội">Số đội: {[2, 3, 4].map(n => <button key={n} type="button" aria-pressed={teams === n} onClick={() => { setTeams(n); setTurn(0); }}>{n}</button>)}</div>}
    {!question && <>
      <p className={styles.hint} role="status">{Object.keys(used).length === total ? "Hết câu hỏi. Cả lớp ghi lại ba lỗi hay mắc nhất." : `Lượt đội ${TEAM_NAMES[turn]}: chọn một ô.`}</p>
      <div className={styles.board}>{GAME_COLUMNS.map((column, c) => <section key={column.id}><h3>{column.name}</h3>
        {column.cells.map((q, i) => <button key={q.id} type="button" data-points={q.points} data-team={used[q.id] >= 0 ? used[q.id] : undefined} disabled={used[q.id] !== undefined} onClick={() => { setCell({ column: c, index: i }); setTried([]); }} aria-label={`${column.name}, ${q.points} điểm`}>{used[q.id] === undefined ? q.points : used[q.id] >= 0 ? TEAM_NAMES[used[q.id]] : "–"}</button>)}
      </section>)}</div>
    </>}
    {question && <div className={styles.ask}>
      <p className={styles.hint}>{GAME_COLUMNS[cell!.column].name}, {question.points} điểm. {over ? "" : tried.length === 0 ? `Đội ${TEAM_NAMES[answering]} trả lời.` : `Sai rồi. Đội ${TEAM_NAMES[answering]} được cướp ${question.points / 2} điểm.`}</p>
      <h3><Rich text={question.prompt} /></h3>
      <div className={styles.options}>{question.options.map((option, i) => {
        const mine = tried.find(t => t.option === i);
        return <button key={option} type="button" className={styles.option} disabled={!!over || !!mine} data-state={over && i === question.answer ? "right" : mine ? "wrong" : undefined} onClick={() => answer(i)}><Rich text={option} /></button>;
      })}</div>
      {over && <div role="status"><p className={styles.feedback} data-state={solved ? "right" : "wrong"}><strong>{solved ? `Đội ${TEAM_NAMES[tried.at(-1)!.team]} ghi điểm.` : "Không đội nào đúng."}</strong> <Rich text={question.explain} /></p>
        <button type="button" className={styles.primary} onClick={close}>Về bảng điểm</button></div>}
    </div>}
  </div>;
}
