import type { ReactNode } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { cn } from "../../lib/utils";
import {
  ALA_LIVE,
  ALA_NAME,
  AlaFooter,
  AlaTopBar,
  AppLink,
  BASE,
  DISCOUNT_CODE,
  OFFER,
  OFFER_ENDS,
  CHECKOUT_URL,
  DEVICES,
  FULL_PRICE,
  FREE_PER_DAY,
  LEGAL_LINKS,
  LEGAL_UPDATED,
  LICENSE_HOST,
  PRICE,
  SELLER,
  SELLER_LOCATION,
  SUPPORT_EMAIL,
  type AlaPageProps,
} from "./alaShared";

/* Policy pages Creem checks before approving the store: terms, privacy, refunds, contact. */

const mail = (
  <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-lime-700 underline-offset-4 hover:underline dark:text-lime-300">
    {SUPPORT_EMAIL}
  </a>
);
const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-lime-700 underline-offset-4 hover:underline dark:text-lime-300">
    {label}
  </a>
);

type Doc = { path: string; title: string; intro: ReactNode; sections: { h: string; body: ReactNode }[] };

const TERMS: Doc = {
  path: `${BASE}/terms`,
  title: "Terms of Service",
  intro: (
    <p>
      These terms cover {ALA_NAME}, a Figma plugin made and sold by {SELLER}, an individual based in {SELLER_LOCATION} (“I”, “me”). By installing or using the plugin, or by buying a Pro license, you agree to them. If you don't agree, please don't use the plugin.
    </p>
  ),
  sections: [
    {
      h: "What You Get",
      body: (
        <>
          <p>The plugin turns frames, groups and loose layers in your Figma file into Auto Layout. It has two plans.</p>
          <p>The free plan converts up to {FREE_PER_DAY} frames a day, counted on your device and reset at midnight your local time. A frame counts once a run finishes, and undoing the run doesn't give it back.</p>
          <p>A Pro license costs {PRICE} USD, paid once.{OFFER && ` That is the Christmas and New Year launch price, which ends on ${OFFER_ENDS}. The Buy Pro button applies the discount code ${DISCOUNT_CODE} for you. After that date, Pro costs ${FULL_PRICE} USD. If you bought at the launch price, you pay nothing more.`} It removes the daily limit and can be activated on up to {DEVICES} devices. It doesn't expire and doesn't renew.</p>
        </>
      ),
    },
    {
      h: "Payment",
      body: (
        <>
          <p>
            Purchases are processed by Creem, who act as the merchant of record. They take the payment, issue the invoice and collect any sales tax or VAT your country requires, so tax may be added to the price at checkout. The charge shows on your statement as CREEM.IO* STORE.
          </p>
          <p>Prices are in US dollars. Your bank may charge a currency conversion fee, which I don't control.</p>
        </>
      ),
    },
    {
      h: "Delivery",
      body: (
        <p>
          Pro is a digital license key. It's shown on the page right after checkout and sent to the email you used to pay. You activate it by pasting it into the plugin's Pro screen. Nothing is shipped. If the key doesn't arrive within an hour, email {mail}.
        </p>
      ),
    },
    {
      h: "Your License",
      body: (
        <>
          <p>A Pro license is for one person. You can use it for personal and commercial work, on up to {DEVICES} devices. If your team needs it, each person needs their own license.</p>
          <p>
            You may not share or publish your key, resell it, get around the license check or the free limit, or copy and redistribute the plugin's code. I may deactivate a key that's been shared publicly or paid for fraudulently.
          </p>
        </>
      ),
    },
    {
      h: "Your Designs",
      body: (
        <p>
          Your files are yours. The plugin only changes the layers you choose to convert, inside your own Figma file, and I get no rights to anything you make with it. I never see your files.
        </p>
      ),
    },
    {
      h: "Refunds",
      body: (
        <p>
          Pro license sales are final because every feature is available to test on the free plan ({FREE_PER_DAY} frames a day). Exceptions for duplicate charges or billing errors are covered in the{" "}
          <a href={`${BASE}/refunds`} className="font-medium text-lime-700 underline-offset-4 hover:underline dark:text-lime-300">Refund and Cancellation Policy</a>.
        </p>
      ),
    },
    {
      h: "Changes and Availability",
      body: (
        <p>
          The plugin is built on Figma's official Plugin API and is maintained on a reasonable-effort basis for compatibility with Figma updates. A one-time Pro license does not include a guarantee of lifetime updates or perpetual availability if Figma discontinues or materially changes its plugin platform. If I ever stop maintaining or selling the plugin, I will notify Pro buyers by email in advance where possible.
        </p>
      ),
    },
    {
      h: "No Warranty",
      body: (
        <p>
          The plugin is provided as is. I test it on real files, but layouts vary a lot, so review the result before you hand it off, and keep Figma's version history on. Converting a whole page saves a version first, and Undo reverts a run, though not the free frames it used.
        </p>
      ),
    },
    {
      h: "Limit of Liability",
      body: (
        <p>
          As far as the law allows, my total liability for anything related to the plugin is limited to what you paid me for it in the 12 months before the claim. I'm not liable for lost profits, lost data or indirect damages. Nothing here takes away rights you have under consumer law that can't be waived.
        </p>
      ),
    },
    {
      h: "Governing Law",
      body: (
        <p>These terms are governed by the laws of India, and the courts of Chennai have jurisdiction. If you're a consumer, you also keep the protections of the law where you live.</p>
      ),
    },
    {
      h: "Changes to These Terms",
      body: (
        <p>If I change these terms, I'll update the date at the top. For a change that affects what Pro buyers get, I'll email them before it takes effect.</p>
      ),
    },
    { h: "Contact", body: <p>Questions about these terms go to {mail}.</p> },
  ],
};

const PRIVACY: Doc = {
  path: `${BASE}/privacy`,
  title: "Privacy Policy",
  intro: (
    <p>
      Short version: the plugin never sends your designs anywhere. It talks to one service, Creem, and only to check a Pro license key. Below is everything it stores and sends, and what happens to your details when you buy.
    </p>
  ),
  sections: [
    {
      h: "What the Plugin Stores",
      body: (
        <>
          <p>The plugin saves a few values in Figma's plugin storage, which lives on your device:</p>
          <ul>
            <li>How many free frames you've used today, and the date.</li>
            <li>The latest time it has seen on your clock, so setting the clock back can't reset the free limit.</li>
            <li>If you have Pro: your license key, its activation ID, and when it was last confirmed.</li>
          </ul>
          <p>Removing the plugin from Figma removes these values.</p>
        </>
      ),
    },
    {
      h: "What the Plugin Sends",
      body: (
        <p>
          When you activate a key, and later when the plugin checks it again, it sends your license key, its activation ID and the label “Figma plugin” to Creem at {LICENSE_HOST}. That's the only network request it can make. Figma enforces this through the plugin's manifest.
        </p>
      ),
    },
    {
      h: "What It Never Collects",
      body: (
        <p>
          Your designs, layer names, file names, your Figma account details and your usage. There are no analytics, no tracking and no cookies inside the plugin.
        </p>
      ),
    },
    {
      h: "When You Buy Pro",
      body: (
        <>
          <p>
            Checkout runs on Creem. As merchant of record, they collect your name, email, billing country or address and payment details, and handle them under their own {ext("https://www.creem.io/privacy", "Privacy Policy")}. I never see your card details.
          </p>
          <p>
            From Creem, I get your name, email, country, what you bought, and the status of your key. I use that to deliver your key, help you when you write in, process refunds, and keep the records tax law requires. I don't send marketing emails and I never sell or share your details.
          </p>
        </>
      ),
    },
    {
      h: "Emails You Send Me",
      body: <p>If you email {SUPPORT_EMAIL}, I keep the conversation so I can help you. Ask and I'll delete it, unless it's tied to a purchase I have to keep records for.</p>,
    },
    {
      h: "This Website",
      body: (
        <p>
          viknesh.me uses Google Analytics to count page views and see which pages people read. It sets cookies in your browser for that. You can block them with your browser's settings or an extension, and the site works the same.
        </p>
      ),
    },
    {
      h: "How Long I Keep It",
      body: <p>Purchase records are kept for as long as tax and accounting law requires. Support emails are kept while they're useful for helping you, or until you ask me to delete them.</p>,
    },
    {
      h: "Your Rights",
      body: (
        <p>
          You can ask to see the details I hold about you, correct them, or delete them, wherever you live. Email {mail} and I'll reply within 30 days. If you're in the EU or UK, you can also complain to your local data protection authority.
        </p>
      ),
    },
    { h: "Children", body: <p>The plugin and checkout aren't meant for children under 13, and I don't knowingly collect their details.</p> },
    { h: "Changes", body: <p>If this policy changes, I'll update the date at the top. Contact: {mail}.</p> },
  ],
};

const REFUNDS: Doc = {
  path: `${BASE}/refunds`,
  title: "Refund and Cancellation Policy",
  intro: (
    <p>
      All Pro license sales are final. Every feature of {ALA_NAME} is unlocked on the free plan for {FREE_PER_DAY} frames every day, so please test it on your real Figma files before buying.
    </p>
  ),
  sections: [
    {
      h: "All Sales Are Final",
      body: (
        <>
          <p>
            Because {ALA_NAME} is a digital license key delivered immediately and you can test the full feature set for free every day, purchases are non-refundable once completed.
          </p>
          <p>
            Nothing in this policy limits consumer refund rights that cannot be waived under the laws where you live.
          </p>
        </>
      ),
    },
    {
      h: "Exceptions",
      body: (
        <>
          <p>
            Email {mail} with the email address you paid with or your order ID if you were charged twice, hit a billing error, or the plugin stopped working due to a technical issue on my side that I cannot fix. I will review it and issue a refund through Creem within 2 business days (usually appearing in 5 to 10 business days, depending on your bank).
          </p>
          <p>When a refund is issued, the associated license key is deactivated.</p>
        </>
      ),
    },
    {
      h: "Cancellation",
      body: (
        <p>
          Pro is a single payment, not a subscription. Nothing renews and you won't be charged again, so there's nothing to cancel. To stop using the plugin, remove it from Figma. To move your key to a different device, email me and I'll free up a slot.
        </p>
      ),
    },
    {
      h: "Before a Chargeback",
      body: <p>Please email me first. A refund is faster for you than a dispute through your bank, and I'll never argue with a fair request.</p>,
    },
    { h: "Free Plan", body: <p>The free plan has no payment, so there's nothing to refund.</p> },
  ],
};

const SUPPORT: Doc = {
  path: `${BASE}/support`,
  title: "Support and Contact",
  intro: (
    <p>
      I make {ALA_NAME} myself, so your email comes straight to me. I reply within 2 business days, usually sooner.
    </p>
  ),
  sections: [
    {
      h: "Email",
      body: (
        <>
          <p className="!mt-0">
            <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(ALA_NAME)}`} className="inline-flex items-center gap-2 rounded-lg bg-lime-700 px-6 py-3 text-base font-medium leading-[1.6] text-white no-underline transition-colors hover:bg-lime-600">
              <Mail className="h-4 w-4" />
              {SUPPORT_EMAIL}
            </a>
          </p>
          <p>
            Include the email you paid with or your order ID if it's about Pro. For an error, use the plugin's Copy Error button and paste what it copies.
          </p>
        </>
      ),
    },
    {
      h: "Common Fixes",
      body: (
        <ul>
          <li><b className="font-medium">The key won't activate.</b> Copy the whole key from your receipt email, with no spaces. It works on {DEVICES} devices, so if you've used both, email me to free one.</li>
          <li><b className="font-medium">Free frames say they're paused.</b> Your computer's clock moved back. They come back once the clock passes the latest time the plugin saw.</li>
          <li><b className="font-medium">Pro went back to free after a trip.</b> The plugin checks your key with Creem from time to time. Open the plugin while online and it checks again on its own.</li>
          <li><b className="font-medium">The result isn't what I expected.</b> Undo reverts the layout. Send me a screenshot of the frame before and after, and I'll look into it.</li>
        </ul>
      ),
    },
    {
      h: "Payments and Invoices",
      body: (
        <p>
          Creem handles checkout, invoices and tax as merchant of record. Your receipt email has the invoice, and you can find past orders at {ext("https://creem.io/my-orders/login", "creem.io/my-orders")} with the email you paid with. For a payment question, write to me, or to Creem through their {ext("https://www.creem.io/contact", "contact page")}.
        </p>
      ),
    },
    {
      h: "Business Details",
      body: (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-[180px_1fr]">
          {[
            ["Product", `${ALA_NAME}, a Figma plugin`],
            ["Seller", `${SELLER}, individual`],
            ["Location", SELLER_LOCATION],
            ["Email", SUPPORT_EMAIL],
            ["Price", `Free plan, or Pro for ${PRICE} USD paid once`],
            ["Payments", "Creem, merchant of record"],
            ["Website", "viknesh.me/unmess"],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="font-medium text-zinc-950 dark:text-zinc-50">{k}</dt>
              <dd className="m-0">{v}</dd>
            </div>
          ))}
        </dl>
      ),
    },
  ],
};

function LegalPage({ doc, ...props }: AlaPageProps & { doc: Doc }) {
  const { onNavigatePath, onBackHome } = props;
  return (
    <div className="min-h-screen overflow-x-clip bg-white text-zinc-950 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50">
      <AlaTopBar
        {...props}
        right={
          ALA_LIVE && <a href={CHECKOUT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center whitespace-nowrap rounded-lg bg-white px-3 text-xs font-medium leading-[1.6] text-zinc-950">
            Buy Pro · {PRICE}
          </a>
        }
      />
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 pb-24 pt-28 sm:px-6 sm:pt-36 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <AppLink href={BASE} onNavigatePath={onNavigatePath} className="inline-flex items-center gap-2 text-xs font-medium leading-[1.6] text-zinc-500 hover:text-zinc-950 dark:hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" />
            {ALA_NAME}
          </AppLink>
          <nav aria-label="Plugin policies" className="mt-6">
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {LEGAL_LINKS.map((l) => {
                const current = l.href === doc.path;
                return (
                  <li key={l.href}>
                    <AppLink
                      href={l.href}
                      onNavigatePath={onNavigatePath}
                      className={cn(
                        "block rounded-md px-3 py-1 text-xs leading-[1.6] transition-colors lg:rounded-lg lg:text-sm",
                        current
                          ? "bg-zinc-950 font-medium text-white dark:bg-white dark:text-zinc-950"
                          : "text-zinc-600 ring-1 ring-zinc-200 hover:text-zinc-950 lg:ring-0 dark:text-zinc-400 dark:ring-zinc-800 dark:hover:text-white",
                      )}
                    >
                      {l.label}
                    </AppLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
        <article className="max-w-[720px] lg:col-span-9">
          <h1 className="text-[32px] font-medium leading-[1.5] sm:text-[48px]">{doc.title}</h1>
          <p className="mt-2 text-xs leading-[1.6] text-zinc-500">
            {ALA_NAME} · Last updated {LEGAL_UPDATED}
          </p>
          <div className="mt-8 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300 [&_p+p]:mt-4">{doc.intro}</div>
          {doc.sections.map((s) => (
            <section key={s.h} className="mt-10 border-t border-zinc-200/80 pt-8 dark:border-zinc-800/80">
              <h2 className="text-xl font-medium leading-[1.5]">{s.h}</h2>
              <div className="mt-4 space-y-4 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400 [&_b]:font-medium [&_b]:text-zinc-900 dark:[&_b]:text-zinc-100 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                {s.body}
              </div>
            </section>
          ))}
        </article>
      </main>
      <AlaFooter onNavigatePath={onNavigatePath} onBackHome={onBackHome} />
    </div>
  );
}

export const AlaTerms = (p: AlaPageProps) => <LegalPage doc={TERMS} {...p} />;
export const AlaPrivacy = (p: AlaPageProps) => <LegalPage doc={PRIVACY} {...p} />;
export const AlaRefunds = (p: AlaPageProps) => <LegalPage doc={REFUNDS} {...p} />;
export const AlaSupport = (p: AlaPageProps) => <LegalPage doc={SUPPORT} {...p} />;
