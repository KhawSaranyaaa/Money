"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import { MoneyText } from "@/components/ui/money-text";

type Person = { id: number; name: string; color: string; active: boolean };
type SplitMode = "equal" | "percent" | "amount";
type Expense = {
  id: number;
  title: string;
  amount: number;
  payerId: number;
  createdBy: number;
  mode: SplitMode;
  allocations: { personId: number; amount: number; percent?: number }[];
};
type View = "overview" | "expenses" | "people" | "settle";
type PairStatus = "reported" | "settled";

const colors = ["#ffaaa0", "#a992ff", "#50d0c5", "#ffe26c", "#ffa96f", "#55c6df"];
const starterPeople: Person[] = [
  { id: 1, name: "คุณ", color: colors[0], active: true },
  { id: 2, name: "มิน", color: colors[1], active: true },
  { id: 3, name: "เจ", color: colors[2], active: true },
  { id: 4, name: "ฝน", color: colors[3], active: true },
];
const splitEvenly = (amount: number, ids: number[]) => {
  const base = Math.floor(amount / ids.length);
  let remainder = amount - base * ids.length;
  return ids.map((personId) => ({ personId, amount: base + (remainder-- > 0 ? 1 : 0) }));
};
const starterExpenses: Expense[] = [
  { id: 1, title: "พิซซ่าถาดใหญ่", amount: 89000, payerId: 2, createdBy: 1, mode: "equal", allocations: splitEvenly(89000, [1, 2, 3, 4]) },
  { id: 2, title: "น้ำอัดลม + น้ำแข็ง", amount: 24500, payerId: 1, createdBy: 1, mode: "equal", allocations: splitEvenly(24500, [1, 2, 3, 4]) },
  { id: 3, title: "ขนมกินเล่น", amount: 36000, payerId: 4, createdBy: 1, mode: "equal", allocations: splitEvenly(36000, [1, 2, 3, 4]) },
];
const baht = (satang: number) => <MoneyText amountSatang={satang} />;

export function PartyDemo() {
  const [showCreate, setShowCreate] = useState(false);
  const [partyName, setPartyName] = useState("");
  const [hostName, setHostName] = useState("");
  const [activeParty, setActiveParty] = useState("");
  const [ownerId, setOwnerId] = useState(1);
  const [actorId, setActorId] = useState(1);
  const [expandedPersonId, setExpandedPersonId] = useState<number | null>(null);
  const [view, setView] = useState<View>("overview");
  const [people, setPeople] = useState<Person[]>(starterPeople);
  const [expenses, setExpenses] = useState<Expense[]>(starterExpenses);
  const [statuses, setStatuses] = useState<Record<string, PairStatus>>({});
  const [proofs, setProofs] = useState<Record<string, { name: string; dataUrl: string }>>({});
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);
  const [showInviteToast, setShowInviteToast] = useState(false);
  const [newExpense, setNewExpense] = useState({ title: "", amount: "", payerId: "" });
  const [newPerson, setNewPerson] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [splitMode, setSplitMode] = useState<SplitMode>("equal");
  const [splitValues, setSplitValues] = useState<Record<number, string>>({});
  const [formError, setFormError] = useState("");

  const total = useMemo(() => expenses.reduce((sum, expense) => sum + expense.amount, 0), [expenses]);
  const debts = useMemo(() => {
    const sums = new Map<string, { debtorId: number; creditorId: number; amount: number }>();
    for (const expense of expenses) for (const allocation of expense.allocations) {
      if (allocation.personId === expense.payerId || allocation.amount <= 0) continue;
      const key = `${allocation.personId}:${expense.payerId}`;
      const old = sums.get(key);
      sums.set(key, { debtorId: allocation.personId, creditorId: expense.payerId, amount: (old?.amount ?? 0) + allocation.amount });
    }
    return [...sums.values()].filter((debt) => debt.amount > 0);
  }, [expenses]);
  const settledCount = debts.filter((debt) => statuses[`${debt.debtorId}:${debt.creditorId}`] === "settled").length;
  const actorIsOwner = actorId === ownerId;
  const activePeople = people.filter((person) => person.active);
  const actorIsActive = people.find((person) => person.id === actorId)?.active ?? false;
  const canAddExpense = actorIsOwner || actorIsActive;
  const draftAmountSatang = Math.round(Number(newExpense.amount || 0) * 100);
  const draftPercentTotal = selectedIds.reduce((sum, id) => sum + Math.round(Number(splitValues[id] || 0) * 100), 0);
  const draftAmountTotal = selectedIds.reduce((sum, id) => sum + Math.round(Number(splitValues[id] || 0) * 100), 0);
  const allSplitValuesEntered = selectedIds.length > 0 && selectedIds.every((id) => splitValues[id] !== undefined && splitValues[id] !== "" && Number.isFinite(Number(splitValues[id])) && Number(splitValues[id]) >= 0);
  const splitIsValid = splitMode === "equal" || (allSplitValuesEntered && (splitMode === "percent" ? draftPercentTotal === 10000 : draftAmountTotal === draftAmountSatang));

  function createParty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const host = hostName.trim() || "คุณ";
    const group = starterPeople.map((person) => person.id === 1 ? { ...person, name: host } : person);
    setOwnerId(1); setActorId(1); setPeople(group);
    setExpenses(starterExpenses); setStatuses({}); setProofs({});
    setActiveParty(partyName.trim() || "ปาร์ตี้บ้านเรา");
    setView("overview"); setShowCreate(false);
  }

  function openExpenseForm(expense?: Expense) {
    setEditingExpenseId(expense?.id ?? null);
    setNewExpense(expense ? { title: expense.title, amount: (expense.amount / 100).toFixed(2), payerId: String(expense.payerId) } : { title: "", amount: "", payerId: String(actorId) });
    setSelectedIds(expense ? expense.allocations.map((item) => item.personId) : activePeople.map((person) => person.id));
    setSplitMode(expense?.mode ?? "equal");
    setSplitValues(expense ? Object.fromEntries(expense.allocations.map((item) => [item.personId, expense.mode === "percent" ? String(item.percent ?? 0) : (item.amount / 100).toFixed(2)])) : {});
    setFormError("");
    setShowExpenseForm(true);
  }

  function saveExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Math.round(Number(newExpense.amount) * 100);
    if (!newExpense.title.trim() || !Number.isFinite(amount) || amount < 1) return;
    if (!selectedIds.length) { setFormError("เลือกสมาชิกที่แชร์บิลอย่างน้อย 1 คน"); return; }
    let allocations: Expense["allocations"];
    if (splitMode === "equal") {
      allocations = splitEvenly(amount, selectedIds);
    } else if (splitMode === "percent") {
      const values = selectedIds.map((id) => ({ id, basis: Math.round(Number(splitValues[id] || 0) * 100) }));
      if (values.some((item) => item.basis < 0) || values.reduce((sum, item) => sum + item.basis, 0) !== 10000) {
        setFormError(`เปอร์เซ็นต์รวมต้องเท่ากับ 100% (ตอนนี้ ${((values.reduce((sum, item) => sum + item.basis, 0)) / 100).toFixed(2)}%)`); return;
      }
      let remaining = amount;
      allocations = values.map((item, index) => {
        const allocation = index === values.length - 1 ? remaining : Math.floor(amount * item.basis / 10000);
        remaining -= allocation;
        return { personId: item.id, amount: allocation, percent: item.basis / 100 };
      });
    } else {
      allocations = selectedIds.map((id) => ({ personId: id, amount: Math.round(Number(splitValues[id] || 0) * 100) }));
      const allocated = allocations.reduce((sum, item) => sum + item.amount, 0);
      if (allocations.some((item) => item.amount < 0) || allocated !== amount) {
        setFormError(`ยอดแบ่งรวมต้องเท่ากับ ${baht(amount)} (ตอนนี้ ${baht(allocated)})`); return;
      }
    }
    const nextExpense: Expense = {
      id: editingExpenseId ?? Date.now(), title: newExpense.title.trim(), amount,
      payerId: Number(newExpense.payerId || actorId), createdBy: expenses.find((item) => item.id === editingExpenseId)?.createdBy ?? actorId, mode: splitMode, allocations,
    };
    setExpenses((items) => editingExpenseId === null ? [...items, nextExpense] : items.map((item) => item.id === editingExpenseId ? nextExpense : item));
    setStatuses({});
    setShowExpenseForm(false); setEditingExpenseId(null); setFormError("");
  }

  function addPerson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newPerson.trim();
    if (!name || people.some((person) => person.name.toLocaleLowerCase() === name.toLocaleLowerCase())) return;
    setPeople((items) => [...items, { id: Date.now(), name, color: colors[items.length % colors.length], active: true }]);
    setNewPerson("");
  }

  function pairKey(debtorId: number, creditorId: number) { return `${debtorId}:${creditorId}`; }
  function markTransferred(debtorId: number, creditorId: number) {
    setStatuses((items) => ({ ...items, [pairKey(debtorId, creditorId)]: "reported" }));
  }
  function confirmReceived(debtorId: number, creditorId: number) {
    setStatuses((items) => ({ ...items, [pairKey(debtorId, creditorId)]: "settled" }));
  }

  function renderDebtCard(debt: (typeof debts)[number]) {
    const debtor = people.find((person) => person.id === debt.debtorId);
    const creditor = people.find((person) => person.id === debt.creditorId);
    const key = pairKey(debt.debtorId, debt.creditorId);
    const status = statuses[key];
    const waitingForReceiver = status === "reported";
    const relatedExpenses = expenses.flatMap((expense) => {
      if (expense.payerId !== debt.creditorId) return [];
      const allocation = expense.allocations.find((item) => item.personId === debt.debtorId);
      return allocation ? [{ title: expense.title, amount: allocation.amount }] : [];
    });
    return <article className="settlement-card" key={key}>
      <div className="settlement-top"><div><b>{debtor?.name} <span>→</span> {creditor?.name}</b><small>{baht(debt.amount)}</small></div><span className={`settlement-status ${status ?? "unpaid"}`}>{status === "settled" ? "เคลียร์แล้ว" : waitingForReceiver ? "รอยืนยันรับเงิน" : "รอโอน"}</span></div>
      <details className="debt-breakdown"><summary>ดูบิลในยอดนี้ · {relatedExpenses.length} รายการ</summary>{relatedExpenses.map((item, index) => <div key={`${item.title}-${index}`}><span>{item.title}</span><b>{baht(item.amount)}</b></div>)}</details>
      {status !== "settled" && <div className="settlement-actions">{actorId === debt.debtorId && status !== "reported" && <><label className="proof-upload">แนบสลิป (ไม่บังคับ)<input accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === "string") setProofs((items) => ({ ...items, [key]: { name: file.name, dataUrl: reader.result as string } })); }; reader.readAsDataURL(file); }} type="file" /><span>{proofs[key]?.name ?? "เลือกไฟล์ภาพ"}</span></label><button className="small-action" onClick={() => markTransferred(debt.debtorId, debt.creditorId)} type="button">แจ้งว่าโอนแล้ว</button></>}{actorId === debt.creditorId && waitingForReceiver && <button className="small-action" onClick={() => confirmReceived(debt.debtorId, debt.creditorId)} type="button">ยืนยันว่าได้รับแล้ว</button>}{actorId === debt.debtorId && waitingForReceiver && <small>รอ {creditor?.name} ยืนยันรับเงิน</small>}{actorId === debt.creditorId && !waitingForReceiver && <small>รอ {debtor?.name} โอนเงิน</small>}{actorId === debt.creditorId && waitingForReceiver && proofs[key] && <details className="proof-preview"><summary>ดูสลิปที่แนบ</summary><Image alt={`หลักฐานการโอนจาก ${debtor?.name}`} height={320} src={proofs[key].dataUrl} unoptimized width={260} /></details>}</div>}
    </article>;
  }

  const tabs: { id: View; label: string; icon: string }[] = [
    { id: "overview", label: "ภาพรวม", icon: "✳" }, { id: "expenses", label: "รายการ", icon: "🧾" },
    { id: "people", label: "สมาชิก", icon: "👋" }, { id: "settle", label: "เคลียร์เงิน", icon: "💸" },
  ];

  if (!activeParty) return <>
    <button className="party-create sm:w-auto" onClick={() => setShowCreate(true)} type="button">＋ สร้างปาร์ตี้ <span className="button-arrow" aria-hidden="true">→</span></button>
    {showCreate && <div className="dialog-scrim" onClick={() => setShowCreate(false)}>
      <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="create-title" onClick={(event) => event.stopPropagation()}>
        <div className="dialog-topline"><span className="mock-label">MOCKUP · DEMO</span><button className="icon-button" type="button" aria-label="ปิด" onClick={() => setShowCreate(false)}>×</button></div>
        <span className="dialog-spark" aria-hidden="true">✦</span><h2 className="dialog-title" id="create-title">เริ่มปาร์ตี้ของคุณ</h2>
        <p className="dialog-intro">ตั้งชื่อปาร์ตี้และชื่อของคุณ แล้วลองจัดการบิลได้เลย</p>
        <form className="demo-form" onSubmit={createParty}>
          <label>ชื่อปาร์ตี้<input autoFocus maxLength={40} onChange={(event) => setPartyName(event.target.value)} placeholder="เช่น ปาร์ตี้บ้านเจ" value={partyName} /></label>
          <label>ชื่อของคุณ<input maxLength={24} onChange={(event) => setHostName(event.target.value)} placeholder="เช่น มิน" value={hostName} /></label>
          <button className="party-create submit-create" type="submit">ไปที่ปาร์ตี้ <span className="button-arrow" aria-hidden="true">→</span></button>
        </form><p className="dialog-note">ข้อมูลทดลองอยู่ในหน้านี้เท่านั้น รีเฟรชแล้วจะเริ่มใหม่</p>
      </section>
    </div>}
  </>;

  return <div className="demo-scrim" role="presentation"><section className="demo-app" aria-label="ตัวอย่างหน้าจัดการปาร์ตี้">
    <header className="demo-header"><a className="demo-brand" href="#home" onClick={(event) => { event.preventDefault(); setActiveParty(""); }}><span>✳</span> Party Split</a><span className="mock-label">MOCKUP · DEMO</span><button className="icon-button" type="button" aria-label="กลับหน้าแรก" onClick={() => setActiveParty("")}>×</button></header>
    <div className="demo-body">
      <aside className="demo-sidebar"><p className="sidebar-kicker">ปาร์ตี้ของคุณ</p><div className="sidebar-party"><span className="party-icon">🎉</span><span><b>{activeParty}</b><small>{activePeople.length} คน · กำลังเช็กชื่อ</small></span></div>
        <nav className="demo-nav" aria-label="เมนูปาร์ตี้">{tabs.map((item) => <button className={view === item.id ? "nav-item selected" : "nav-item"} key={item.id} onClick={() => setView(item.id)} type="button"><span>{item.icon}</span>{item.label}{item.id === "settle" && <i>{debts.length - settledCount}</i>}</button>)}</nav>
        <div className="sidebar-party-note"><span>✦</span><p>ทุกคนช่วยกันจด<br />แล้วกลับไปสนุกต่อ!</p></div>
      </aside>
      <main className="demo-main">
        <div className="demo-main-head"><div><p className="eyebrow">PARTY DASHBOARD <span>·</span> โหมดทดลอง</p><h1>{activeParty}</h1><p className="subhead">รวมค่าใช้จ่าย แบ่งบิล และเคลียร์เงินเป็นรายคู่</p></div><button className="invite-button" type="button" onClick={() => { setShowInviteToast(true); window.setTimeout(() => setShowInviteToast(false), 2800); }}>＋ ชวนเพื่อน</button></div>
        {showInviteToast && <div className="invite-toast" role="status">โหมดทดลองยังไม่มีลิงก์เข้าร่วม · เพิ่มชื่อเพื่อนในเมนูสมาชิกได้เลย</div>}
        <div className="summary-grid">
          <article className="summary-card total-card"><span className="summary-icon">🧾</span><span className="summary-label">ยอดรวมทั้งหมด</span><strong>{baht(total)}</strong><small>{expenses.length} รายการในปาร์ตี้นี้</small></article>
          <article className="summary-card share-card"><span className="summary-icon">🪙</span><span className="summary-label">ยอดค้างทั้งหมด</span><strong>{baht(debts.filter((debt) => statuses[pairKey(debt.debtorId, debt.creditorId)] !== "settled").reduce((sum, debt) => sum + debt.amount, 0))}</strong><small>รวมยอดค้างรายคู่</small></article>
          <article className="summary-card paid-card"><span className="summary-icon">✅</span><span className="summary-label">เคลียร์แล้ว</span><strong>{settledCount}<small className="summary-total"> / {debts.length} คู่</small></strong><small>ยืนยันรับเงินแล้ว</small></article>
        </div>
        <div className="demo-columns">
          <section className="demo-panel expense-panel">
            <div className="panel-heading"><div><h2>{view === "people" ? "สมาชิกปาร์ตี้" : view === "settle" ? "รายการโอนที่ต้องเคลียร์" : "รายการค่าใช้จ่าย"}</h2><p>{view === "people" ? "เจ้าของจัดการสมาชิกได้" : view === "settle" ? "แตะชื่อเพื่อดูคู่ที่ต้องเคลียร์" : "รายละเอียดบิลและคนที่แชร์"}</p></div>{(view === "overview" || view === "expenses") && canAddExpense && <button className="small-action" onClick={() => openExpenseForm()} type="button">＋ เพิ่มรายการ</button>}</div>
            {showExpenseForm && <form className="inline-form" onSubmit={saveExpense}>
              <label>รายการ<input autoFocus onChange={(event) => { setNewExpense({ ...newExpense, title: event.target.value }); setFormError(""); }} placeholder="เช่น น้ำแข็ง" value={newExpense.title} required /></label>
              <label>ยอดบิล (บาท)<input min="0.01" step="0.01" onChange={(event) => { setNewExpense({ ...newExpense, amount: event.target.value }); setFormError(""); }} placeholder="0.00" type="number" value={newExpense.amount} required /></label>
              <label>คนสำรองจ่าย<select onChange={(event) => setNewExpense({ ...newExpense, payerId: event.target.value })} value={newExpense.payerId}>{activePeople.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}{people.find((person) => person.id === Number(newExpense.payerId) && !person.active) && <option value={newExpense.payerId}>{people.find((person) => person.id === Number(newExpense.payerId))?.name} · ออกจากปาร์ตี้</option>}</select></label>
              <fieldset className="participant-picker"><legend>ใครแชร์บิลนี้บ้าง? (เลือกคนสำรองจ่ายได้ด้วย)</legend>{people.filter((person) => person.active || selectedIds.includes(person.id)).map((person) => <label key={person.id}><input checked={selectedIds.includes(person.id)} onChange={(event) => { setSelectedIds((ids) => event.target.checked ? [...ids, person.id] : ids.filter((id) => id !== person.id)); setFormError(""); }} type="checkbox" />{person.name}{!person.active && " · ออกจากปาร์ตี้"}</label>)}</fieldset>
              <label>วิธีแบ่ง<select value={splitMode} onChange={(event) => { setSplitMode(event.target.value as SplitMode); setSplitValues({}); setFormError(""); }}><option value="equal">หารเท่ากัน</option><option value="percent">กำหนดเปอร์เซ็นต์</option><option value="amount">กำหนดจำนวนเงิน</option></select></label>
              {splitMode !== "equal" && <div className="allocation-fields">{selectedIds.map((id) => { const person = people.find((item) => item.id === id); return <label key={id}>{person?.name}<span className="allocation-input"><input min="0" step={splitMode === "percent" ? "0.01" : "0.01"} type="number" value={splitValues[id] ?? ""} onChange={(event) => { setSplitValues((items) => ({ ...items, [id]: event.target.value })); setFormError(""); }} placeholder="0" /><small>{splitMode === "percent" ? "%" : "บาท"}</small></span></label>; })}</div>}
              {splitMode === "percent" && <p className="allocation-hint">รวมเปอร์เซ็นต์ให้ครบ 100% ก่อนบันทึก</p>}
              {formError && <p className="form-error" role="alert">{formError}</p>}
              {!formError && splitMode === "percent" && !splitIsValid && <p className="form-error" role="status">เปอร์เซ็นต์รวมตอนนี้ {(draftPercentTotal / 100).toFixed(2)}% · ต้องเท่ากับ 100%</p>}
              {!formError && splitMode === "amount" && !splitIsValid && <p className="form-error" role="status">ยอดแบ่งรวมตอนนี้ {baht(draftAmountTotal)} · ต้องเท่ากับ {baht(draftAmountSatang)}</p>}
              <div className="inline-actions"><button className="plain-action" onClick={() => { setShowExpenseForm(false); setEditingExpenseId(null); }} type="button">ยกเลิก</button><button className="small-action" disabled={!selectedIds.length || !splitIsValid} type="submit">{editingExpenseId === null ? "บันทึกรายการ" : "บันทึกการแก้ไข"}</button></div>
            </form>}
            {view === "settle" ? <div className="member-settlement-list">{people.map((person) => {
              const payable = debts.filter((debt) => debt.debtorId === person.id);
              const receivable = debts.filter((debt) => debt.creditorId === person.id);
              const openPayable = payable.filter((debt) => statuses[pairKey(debt.debtorId, debt.creditorId)] !== "settled");
              const openReceivable = receivable.filter((debt) => statuses[pairKey(debt.debtorId, debt.creditorId)] !== "settled");
              const dueAmount = openPayable.reduce((sum, debt) => sum + debt.amount, 0);
              const receiveAmount = openReceivable.reduce((sum, debt) => sum + debt.amount, 0);
              const isExpanded = expandedPersonId === person.id;
              return <section className="member-settlement-group" key={person.id}><button aria-expanded={isExpanded} className="member-settlement-trigger" onClick={() => { const nextId = isExpanded ? null : person.id; setExpandedPersonId(nextId); if (nextId !== null) setActorId(nextId); }} type="button"><span className="avatar" style={{ background: person.color }}>{person.name.slice(0, 1)}</span><span className="settlement-person-name"><b>{person.name}{!person.active && <small>ออกจากปาร์ตี้</small>}</b><span>ต้องจ่าย {openPayable.length} · ต้องรับ {openReceivable.length}</span></span><span className="settlement-person-totals"><b>จ่าย {baht(dueAmount)}</b><b>รับ {baht(receiveAmount)}</b></span><span className="accordion-chevron">{isExpanded ? "⌃" : "⌄"}</span></button>{isExpanded && <div className="member-settlement-details"><p className="settlement-section-label">ต้องจ่าย</p>{payable.length ? payable.map(renderDebtCard) : <p className="settlement-no-debt">ไม่มีรายการต้องจ่าย</p>}<p className="settlement-section-label">ต้องได้รับ</p>{receivable.length ? receivable.map(renderDebtCard) : <p className="settlement-no-debt">ไม่มีรายการต้องได้รับ</p>}</div>}</section>;
            })}</div> : view === "people" ? <div className="people-list">{people.map((person) => <div className="person-row" key={person.id}><span className="avatar" style={{ background: person.color }}>{person.name.slice(0, 1)}</span><span className="person-name"><b>{person.name}</b><small>{person.id === ownerId ? "เจ้าของปาร์ตี้" : person.active ? "สมาชิก" : "ออกจากปาร์ตี้ · บิลเก่ายังคงอยู่"}</small></span>{actorIsOwner && person.id !== ownerId && <button className="remove-action" onClick={() => setPeople((items) => items.map((item) => item.id === person.id ? { ...item, active: !item.active } : item))} type="button">{person.active ? "นำออก" : "คืนสมาชิก"}</button>}</div>)}</div> : <div className="expense-list">{expenses.length === 0 ? <p className="empty-state">ยังไม่มีรายการ ลองเพิ่มบิลแรกของปาร์ตี้นี้</p> : expenses.map((expense) => {
              const payer = people.find((person) => person.id === expense.payerId);
              const shares = expense.allocations.map((allocation) => `${people.find((person) => person.id === allocation.personId)?.name ?? "สมาชิก"} ${baht(allocation.amount)}`).join(" · ");
              const canDelete = actorIsOwner || (actorIsActive && actorId === expense.createdBy);
              return <div className="expense-row" key={expense.id}><span className="expense-icon">🧾</span><span className="expense-name"><b>{expense.title}</b><small>สำรองจ่ายโดย {payer?.name} · {expense.mode === "equal" ? "หารเท่ากัน" : expense.mode === "percent" ? "แบ่งตามเปอร์เซ็นต์" : "แบ่งตามจำนวนเงิน"}</small><small>{shares}</small></span><strong>{baht(expense.amount)}</strong>{canDelete && <div className="expense-actions"><button className="remove-action" onClick={() => openExpenseForm(expense)} type="button">แก้ไข</button><button aria-label={`ลบรายการ ${expense.title}`} className="remove-action" onClick={() => { setExpenses((items) => items.filter((item) => item.id !== expense.id)); setStatuses({}); }} type="button">ลบ</button></div>}</div>;
            })}</div>}
            {view === "people" && actorIsOwner && <form className="add-person-form" onSubmit={addPerson}><input aria-label="ชื่อสมาชิกใหม่" onChange={(event) => setNewPerson(event.target.value)} placeholder="เพิ่มชื่อเพื่อน..." value={newPerson} /><button className="small-action" type="submit">＋ เพิ่ม</button></form>}
            {view === "overview" && <button className="see-all" onClick={() => setView("expenses")} type="button">ดูรายการทั้งหมด <span>→</span></button>}
          </section>
          <aside className="demo-side-panels"><section className="demo-panel member-panel"><div className="panel-heading"><div><h2>{activeParty}</h2><p>{activePeople.length} คนในปาร์ตี้</p></div><span className="member-count">{activePeople.length}</span></div><div className="avatar-stack">{activePeople.slice(0, 5).map((person) => <span key={person.id} className="avatar" style={{ background: person.color }}>{person.name.slice(0, 1)}</span>)}{actorIsOwner && <button aria-label="เพิ่มสมาชิก" className="avatar add-avatar" onClick={() => setView("people")} type="button">＋</button>}</div><button className="member-link" onClick={() => setView("people")} type="button">จัดการสมาชิก <span>→</span></button></section>
            <section className="demo-panel tip-panel"><span className="tip-star">✦</span><h2>เคลียร์ทีละคู่</h2><p>คนโอนแจ้งการโอน แล้วคนรับยืนยัน ยอดของคู่อื่นจะแยกสถานะกัน</p><button className="tip-link" onClick={() => setView("settle")} type="button">ไปหน้าเคลียร์เงิน →</button></section></aside>
        </div><p className="mock-disclaimer">โหมดทดลองใช้งานได้ในหน้านี้ · ข้อมูลอยู่ชั่วคราวในหน่วยความจำและหายเมื่อปิดหรือรีเฟรชหน้า</p>
      </main>
    </div>
  </section></div>;
}
