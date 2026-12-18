import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PartyDemo } from "@/app/party-demo";

export default function Home() {
  return (
    <main className="min-h-screen px-3 py-4 sm:p-6 lg:p-8">
      <div className="party-frame mx-auto flex min-h-[calc(100svh-2rem)] max-w-6xl flex-col rounded-[1.5rem] border-[3px] border-border bg-background px-5 py-5 shadow-[6px_6px_0_#211f1c] sm:min-h-[calc(100svh-3rem)] sm:px-8 sm:py-6 lg:px-10">
        <header className="flex items-center justify-between gap-3">
          <Link aria-label="Party Split หน้าหลัก" className="flex shrink-0 items-center gap-2 font-black tracking-tight" href="/">
            <span className="grid size-9 place-items-center rounded-xl border-2 border-border bg-coral text-lg shadow-hard-teal">✳</span>
            <span className="text-lg">Party Split</span>
          </Link>
          <Badge tone="yellow" className="text-center text-[13px]">ปาร์ตี้จบ บิลไม่ค้าง</Badge>
        </header>

        <section className="hero-layout grid flex-1 content-center items-center gap-8 py-8 sm:gap-10 sm:py-10 lg:grid-cols-[minmax(0,1.03fr)_minmax(390px,0.97fr)] lg:gap-12 lg:py-7">
          <div className="hero-copy flex flex-col items-center text-center lg:items-start lg:text-left">
            <Badge tone="teal" className="mb-5 text-sm">หารกันแฟร์ ๆ ✨</Badge>
            <h1 className="relative max-w-3xl text-[clamp(2.35rem,8vw,4.5rem)] font-black leading-[1.38] tracking-tight sm:text-6xl lg:text-7xl">
              <span className="title-spark" aria-hidden="true">✦</span>
              สนุกด้วยกัน<br />
              <span className="title-highlight inline-block -rotate-1 rounded-lg bg-yellow px-2 pb-1">หารบิลด้วยกัน</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-muted sm:text-lg">
              เช็กว่าใครมา แบ่งค่าใช้จ่ายตามคนที่ใช้ แล้วเคลียร์เงินกันได้ในที่เดียว
            </p>
            <div className="mt-6 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
              <PartyDemo />
              <span className="text-sm font-medium text-muted">ไม่ต้องสมัครสมาชิก · ใช้บนมือถือได้เลย</span>
            </div>
          </div>

          <div className="sticker-stack" aria-label="ตัวอย่างการทำงานของ Party Split">
            <Card className="party-card status-card relative z-10 flex items-center justify-between gap-3 p-4 sm:gap-4 sm:p-5" shadow="coral">
              <span className="card-tape tape-teal" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-[13px] font-bold uppercase tracking-widest text-muted">Party status</p>
                <h2 className="mt-1 text-xl font-black">แก๊งวันศุกร์</h2>
                <p className="mt-1 text-sm text-muted">เพื่อนพร้อมแล้ว 6 คน</p>
              </div>
              <Badge tone="teal" className="shrink-0 whitespace-nowrap text-[13px]">● กำลังเช็กชื่อ</Badge>
            </Card>

            <div className="feature-pair">
              <Card className="party-card feature-card flex min-h-36 flex-col justify-between p-4 sm:p-5" shadow="purple">
                <span className="card-tape tape-yellow" aria-hidden="true" />
                <span className="card-emoji text-3xl" aria-hidden="true">🧾</span>
                <div>
                  <h2 className="text-balance text-base font-extrabold sm:text-lg">หารตามคนใช้</h2>
                  <p className="mt-1 text-sm leading-6 text-muted">เลือกคนแชร์แต่ละรายการได้</p>
                </div>
              </Card>

              <Card className="party-card feature-card flex min-h-36 flex-col justify-between p-4 sm:p-5" shadow="yellow">
                <span className="card-tape tape-coral" aria-hidden="true" />
                <span className="card-emoji text-3xl" aria-hidden="true">💸</span>
                <div>
                  <h2 className="text-balance text-base font-extrabold sm:text-lg">จ่ายพร้อมหลักฐาน</h2>
                  <p className="mt-1 text-sm leading-6 text-muted">ส่งสลิปให้คนสำรองจ่ายตรวจ</p>
                </div>
              </Card>
            </div>

            <div className="process-ribbon" aria-label="เช็กชื่อ แล้วแยกบิล และเคลียร์เงิน">
              <span className="process-step">เช็กชื่อ <b className="step-check">✓</b></span><i aria-hidden="true">→</i><span className="process-step">แยกบิล <b className="step-check">✓</b></span><i aria-hidden="true">→</i><span className="process-step">เคลียร์เงิน <b className="step-check">✓</b></span>
            </div>
          </div>
        </section>

        <footer className="border-t-2 border-border pt-3 text-center text-sm font-medium text-muted sm:text-left">
          <span>ทำบิลให้เป็นเรื่องง่าย แล้วกลับไปสนุกต่อ ✨</span>
        </footer>
      </div>
    </main>
  );
}
