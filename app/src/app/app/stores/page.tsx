"use client";

import Link from "next/link";
import { Icon } from "@/components/demo/Icon";
import { Mark, StoreAvatar } from "@/components/demo/Shell";
import { ROLE_LABEL } from "@/lib/demo/format";
import { useDemo } from "@/lib/demo/store";

export default function StoresPage() {
  const { state } = useDemo();
  return (
    <div className="ws" style={{ display: "block" }}>
      <div className="picker">
        <div className="inner">
          <Link href="/" className="brandmark" style={{ color: "var(--ink)", padding: "0 0 28px" }}><Mark /> Mirai-Stitch</Link>
          <h1>Your stores</h1>
          <p className="stone" style={{ marginTop: 8 }}>Each store has its own products, orders and team. Your role can be different in each one.</p>
          <ul className="store-list">
            {state.stores.map((s) => (
              <li key={s.id}>
                <Link href={`/app/stores/${s.id}`}>
                  <StoreAvatar store={s} size={40} />
                  <span>
                    <span className="nm" style={{ display: "block" }}>{s.name}</span>
                    <span className="sub">{ROLE_LABEL[s.role]}, {s.domain.subdomain}.miraistitch.co.za</span>
                  </span>
                  <span className="end">
                    {s.status === "live" ? <span className="pill ok">Live</span> : <span className="pill warn">Not launched</span>}
                    <Icon name="chevron" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="b ghost" href="/app/stores/new" style={{ marginTop: 16 }}><Icon name="plus" size={16} /> Create another store</Link>
          <p className="small muted" style={{ marginTop: 28 }}>
            You&apos;re viewing demo data saved in this browser. Nothing here is a real store, order or payment.
          </p>
        </div>
      </div>
    </div>
  );
}
