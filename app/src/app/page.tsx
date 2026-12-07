import Link from "next/link";
import { ArcCarousel } from "@/components/landing/ArcCarousel";
import { BuilderShowcase } from "@/components/landing/BuilderShowcase";
import { PhoneParade } from "@/components/landing/PhoneParade";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { Mark } from "@/components/demo/Shell";
import "@/components/storefront/storefront.css";
import "./landing.css";

const BAND = [
  "Built from your phone", "Your own address", "PayFast card and Instant EFT", "Courier, Pudo and collection rates",
  "Draft, preview, publish", "Orders in one place", "Team roles", "Prices with VAT",
];

/** Split a line into words so each can rise in on its own beat. */
function Words({ text, from }: { text: string; from: number }) {
  return (
    <>
      {text.split(" ").map((w, i, a) => (
        <span key={i}><span className="w" style={{ ["--w" as string]: from + i }}>{w}</span>{i < a.length - 1 ? " " : ""}</span>
      ))}
    </>
  );
}

const STEPS = [
  { t: "Add what you sell", s: "Photos, prices, sizes and stock. Save drafts and finish them when you're ready." },
  { t: "Let the builder lay it out", s: "Answer four questions and get a whole storefront. Change any word on your phone, then publish." },
  { t: "Connect payments and delivery", s: "PayFast for card and Instant EFT. Courier, locker and collection rates you set yourself." },
  { t: "Open the doors", s: "Launch on your own address and share links that go straight to your products." },
];

export default function Landing() {
  return (
    <div className="lp">
      <LandingMotion />
      <header className="lp-nav">
        <Link href="/" className="lp-brand"><Mark size={26} /> Mirai-Stitch</Link>
        <nav aria-label="Main">
          <a href="#build">Builder</a>
          <a href="#how">How it works</a>
          <a href="#own">Your own store</a>
          <a href="#demo">Demo</a>
        </nav>
        <div className="lp-nav-cta">
          <Link className="lp-pill ghost" href="/app/stores">Sign in</Link>
          <Link className="lp-pill" href="/app/stores/new">Open a store</Link>
        </div>
      </header>

      <section className="lp-hero" aria-labelledby="lp-h">
        <p className="lp-badge"><span>Early access</span> For South African businesses</p>
        <h1 id="lp-h" className="lp-h1">
          <span className="l1"><Words text="Your own shop." from={0} /></span>
          <span className="l2"><Words text="Not a marketplace stall." from={3} /></span>
        </h1>
        <p className="lp-sub">
          Answer four questions on your phone and get a storefront on your own address, with PayFast payments
          and the couriers your buyers already know.
        </p>
        <ArcCarousel />
        <div className="lp-cta">
          <Link className="lp-main" href="/app/stores/new">Open a store</Link>
          <a className="lp-link" href="#demo">Walk through the demo</a>
        </div>
      </section>

      <div className="lp-band" aria-label="What's included">
        <div className="lp-band-track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined}>
              {BAND.map((b) => <li key={b}>{b}</li>)}
            </ul>
          ))}
        </div>
      </div>

      <section className="lp-build" id="build" aria-labelledby="build-h">
        <div className="lp-build-copy" data-reveal>
          <p className="lp-eyebrow">The store builder</p>
          <h2 id="build-h" className="lp-h2">Four answers. <em>A whole store.</em></h2>
          <p>Setting up an online shop shouldn&apos;t feel like learning new software. Tell Mirai-Stitch what you sell and how you like it to look, and it lays out your homepage, writes starting headlines, sets your colours and adds delivery rates.</p>
          <p>Then change anything from your phone: tap a section, edit the words, publish.</p>
          <Link className="lp-main" href="/app/stores/new">Build my store</Link>
        </div>
        <div data-reveal style={{ ["--d" as string]: "120ms" }}>
          <BuilderShowcase />
        </div>
      </section>

      <section className="lp-how" id="how" aria-labelledby="how-h">
        <h2 id="how-h" className="lp-h2" data-reveal>From first product to first parcel</h2>
        <ol className="lp-steps">
          {STEPS.map((s, i) => (
            <li key={s.t} data-reveal style={{ ["--d" as string]: `${i * 110}ms` }}>
              <span className="lp-knot" aria-hidden>{i + 1}</span>
              <h3>{s.t}</h3>
              <p>{s.s}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="lp-own" id="own" aria-labelledby="own-h">
        <span className="lp-spot" aria-hidden />
        <div className="lp-own-copy" data-reveal>
          <h2 id="own-h" className="lp-h2">When someone taps your link, they land in your shop.</h2>
          <p>Not on a page of competitors selling the same thing for R20 less. Mirai-Stitch runs your store in the background; the name on the door is yours.</p>
        </div>
        <dl className="lp-facts" data-reveal-group>
          <div data-reveal style={{ ["--d" as string]: "0ms" }}><dt>Your address</dt><dd>Start on yourname.miraistitch.co.za, then connect a domain you own.</dd></div>
          <div data-reveal style={{ ["--d" as string]: "90ms" }}><dt>Your customers</dt><dd>Buyers belong to your store. Their details aren&apos;t shared with other shops.</dd></div>
          <div data-reveal style={{ ["--d" as string]: "180ms" }}><dt>Your team</dt><dd>Invite people who pack, post or write product copy, each with only the access they need.</dd></div>
          <div data-reveal style={{ ["--d" as string]: "270ms" }}><dt>Your money, kept separate</dt><dd>Your subscription is billed on its own. It never touches what buyers pay you.</dd></div>
        </dl>
      </section>

      <section className="lp-demo" id="demo" aria-labelledby="demo-h">
        <PhoneParade />
        <h2 id="demo-h" className="lp-h2" data-reveal>Walk through a working store</h2>
        <p>Northgate Trading is a sample shop with products, orders and a published storefront. Change something in the workspace and watch the storefront update.</p>
        <div className="lp-demo-links" data-reveal style={{ ["--d" as string]: "120ms" }}>
          <Link className="lp-main" href="/app/stores/st_northgate">Open the merchant workspace</Link>
          <Link className="lp-pill ghost lg" href="/shop/northgate">Visit the storefront</Link>
        </div>
        <p className="lp-fine">Sample data, saved only in your browser. Checkout takes no payment.</p>
      </section>

      <footer className="lp-foot">
        <span className="lp-brand"><Mark size={20} /> Mirai-Stitch</span>
        <span>Made in Durban by Mirai Stack</span>
      </footer>
    </div>
  );
}
