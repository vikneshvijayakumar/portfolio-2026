import type { ReactNode } from "react";
import { Mail } from "lucide-react";
import { cn } from "../../lib/utils";
import { CopyEmail } from "../shared/CopyEmail";
import {
  ALA_NAME,
  AlaFooter,
  AlaTopBar,
  AppLink,
  DISCOUNT_CODE,
  OFFER,
  OFFER_ENDS,
  DEVICES,
  FULL_PRICE,
  FREE_PER_DAY,
  LEGAL_BASE,
  LEGAL_LINKS,
  LEGAL_UPDATED,
  LICENSE_HOST,
  PRICE,
  SELLER,
  SELLER_LOCATION,
  SUPPORT_EMAIL,
  type AlaPageProps,
} from "./alaShared";
import {
  XD_DEVICES,
  XD_DISCOUNT_CODE,
  XD_FULL_PRICE,
  XD_LIVE,
  XD_NAME,
  XD_OFFER,
  XD_OFFER_ENDS_LONG,
  XD_PRICE,
  XD_TRIAL_FRAMES,
} from "../xd-plugin/xdShared";

/* Policy pages shared by both plugins, the ones Creem checks before approving the store: terms, privacy, refunds, contact.
   Terms always cover XD Converter's paid Auto Layout. The other pages mention it only once XD_LIVE is on. */

const LINK = "font-medium text-zinc-950 underline underline-offset-4 dark:text-white";
const mail = <CopyEmail email={SUPPORT_EMAIL} className={LINK} />;
const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
    {label}
  </a>
);
const BOTH = `${ALA_NAME} and ${XD_NAME}`;
const XD_TRIAL = `Auto Layout on your first ${XD_TRIAL_FRAMES} frames`;

type Doc = { path: string; title: string; updated?: string; intro: ReactNode; sections: { h: string; body: ReactNode }[] };

const TERMS: Doc = {
  path: `${LEGAL_BASE}/terms`,
  title: "Terms of Service",
  updated: "December 19, 2026",
  intro: (
    <p>
      These terms cover two Figma plugins, {BOTH}, made and sold by {SELLER}, an individual based in {SELLER_LOCATION} (“I”, “me”). By installing or using either plugin, or by buying a license, you agree to them. If you don't agree, please don't use the plugins.
    </p>
  ),
  sections: [
    {
      h: ALA_NAME,
      body: (
        <p>
          {ALA_NAME} turns frames, groups and loose layers in your Figma file into Auto Layout. The free plan converts up to {FREE_PER_DAY} frames a day, counted on your device and reset at midnight your local time. A frame counts once a run finishes, and undoing the run doesn't give it back. A Pro license costs {PRICE} USD, paid once.{OFFER && ` That is the Christmas and New Year launch price, which ends on ${OFFER_ENDS}. The Buy Pro button applies the discount code ${DISCOUNT_CODE} for you. After that date, Pro costs ${FULL_PRICE} USD. If you bought at the launch price, you pay nothing more.`} It removes the daily limit and can be activated on up to {DEVICES} devices.
        </p>
      ),
    },
    {
      h: XD_NAME,
      body: (
        <>
          <p>
            {XD_NAME} imports Adobe XD files into Figma. Imports are free, with no artboard limit. Auto Layout is a paid unlock, and you can try it free on your first {XD_TRIAL_FRAMES} frames.
          </p>
          <p>
            A license costs {XD_PRICE} USD, paid once.{XD_OFFER && ` That is the launch price, which ends on ${XD_OFFER_ENDS_LONG}. The plugin's buy button applies the discount code ${XD_DISCOUNT_CODE} for you. After that date, the license costs ${XD_FULL_PRICE} USD. If you bought at the launch price, you pay nothing more.`} It turns on Auto Layout for every import and for frames you already imported, and can be activated on up to {XD_DEVICES} devices. Sales are final, with the exceptions listed under Refunds.
          </p>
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
          <p>A license is paid once. It doesn't expire and doesn't renew.</p>
          <p>Prices are in US dollars. Your bank may charge a currency conversion fee, which I don't control.</p>
        </>
      ),
    },
    {
      h: "Delivery",
      body: (
        <p>
          A license is a digital key. It's shown on the page right after checkout and sent to the email you used to pay. You activate it by pasting it into the plugin. Nothing is shipped. If the key doesn't arrive within an hour, email {mail}.
        </p>
      ),
    },
    {
      h: "Your License",
      body: (
        <>
          <p>A license is for one person and one plugin. You can use it for personal and commercial work, on the number of devices listed above. If your team needs it, each person needs their own license.</p>
          <p>
            You may not share or publish your key, resell it, get around the license check or a free limit, or copy and redistribute a plugin's code. I may deactivate a key that's been shared publicly or paid for fraudulently.
          </p>
        </>
      ),
    },
    {
      h: "Your Designs",
      body: (
        <p>
          Your files are yours. The plugins only change layers inside your own Figma file, and {XD_NAME} reads your .xd file on your computer without uploading it. I get no rights to anything you make with them, and I never see your files.
        </p>
      ),
    },
    {
      h: "Refunds",
      body: (
        <p>
          License sales are final because you can test each paid feature for free first: {ALA_NAME} on {FREE_PER_DAY} frames a day, and {XD_NAME}'s {XD_TRIAL}. Exceptions for duplicate charges or billing errors are covered in the{" "}
          <a href={`${LEGAL_BASE}/refunds`} className={LINK}>Refund and Cancellation Policy</a>.
        </p>
      ),
    },
    {
      h: "Changes and Availability",
      body: (
        <p>
          The plugins are built on Figma's official Plugin API, and I keep them working with Figma updates as best I reasonably can. A license paid once does not guarantee updates forever, or that a plugin stays available if Figma discontinues or materially changes its plugin platform. If I ever stop maintaining or selling a plugin, I will email its buyers in advance where possible.
        </p>
      ),
    },
    {
      h: "No Warranty",
      body: (
        <p>
          The plugins are provided as is. I test them on real files, but layouts vary a lot, so review the result before you hand it off, and keep Figma's version history on. {ALA_NAME} saves a version before it converts a whole page, and Undo reverts a run, though not the free frames it used.
        </p>
      ),
    },
    {
      h: "Limit of Liability",
      body: (
        <p>
          As far as the law allows, my total liability for anything related to a plugin is limited to what you paid me for it in the 12 months before the claim. I'm not liable for lost profits, lost data or indirect damages. Nothing here takes away rights you have under consumer law that can't be waived.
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
      body: <p>If I change these terms, I'll update the date at the top. For a change that affects what buyers get, I'll email them before it takes effect.</p>,
    },
    { h: "Contact", body: <p>Questions about these terms go to {mail}.</p> },
  ],
};

const PRIVACY: Doc = {
  path: `${LEGAL_BASE}/privacy`,
  title: "Privacy Policy",
  intro: (
    <p>
      Short version: neither plugin sends your designs or files anywhere. Each one can talk to one service, Creem, and only to check a license key. Below is everything they store and send, and what happens to your details when you buy.
    </p>
  ),
  sections: [
    {
      h: "What the Plugins Store",
      body: (
        <>
          <p>Each plugin saves a few values in Figma's plugin storage, which lives on your device.</p>
          <p><b>{ALA_NAME}</b> stores:</p>
          <ul>
            <li>How many free frames you've used today, and the date.</li>
            <li>The latest time it has seen on your clock, so setting the clock back can't reset the free limit.</li>
            <li>If you have Pro: your license key, its activation ID, and when it was last confirmed.</li>
          </ul>
          <p><b>{XD_NAME}</b> stores:</p>
          <ul>
            <li>The replacement fonts you picked, so the next import remembers them.</li>
            {XD_LIVE && <li>How many of your free Auto Layout frames you've used.</li>}
            {XD_LIVE && <li>If you bought a license: your key, its activation ID, and when it was last confirmed.</li>}
          </ul>
          <p>
            {XD_NAME} also saves each imported frame's XD layout, such as stack direction, padding and spacing, inside your Figma file with the frame, so Auto Layout can be applied to it later. It stays in your file and is never sent anywhere.
          </p>
          <p>Removing a plugin from Figma removes the values it stored on your device.</p>
        </>
      ),
    },
    {
      h: "What the Plugins Send",
      body: (
        <p>
          When you activate a key, and later when the plugin checks it again, it sends your license key and its activation ID to Creem at {LICENSE_HOST}. That's the only network request either plugin can make. Figma enforces this through each plugin's manifest.
        </p>
      ),
    },
    {
      h: "What They Never Collect",
      body: (
        <p>
          Your designs, your .xd files, layer names, file names, your Figma account details and your usage. There are no analytics, no tracking and no cookies inside the plugins.
        </p>
      ),
    },
    {
      h: "When You Buy a License",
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
    { h: "Children", body: <p>The plugins and checkout aren't meant for children under 13, and I don't knowingly collect their details.</p> },
    { h: "Changes", body: <p>If this policy changes, I'll update the date at the top. Contact: {mail}.</p> },
  ],
};

const REFUNDS: Doc = {
  path: `${LEGAL_BASE}/refunds`,
  title: "Refund and Cancellation Policy",
  intro: (
    <p>
      All license sales are final. You can test each paid feature for free first: {ALA_NAME} on {FREE_PER_DAY} frames every day{XD_LIVE ? `, and ${XD_NAME}'s ${XD_TRIAL}` : ""}. Please try it on your real Figma files before buying.
    </p>
  ),
  sections: [
    {
      h: "All Sales Are Final",
      body: (
        <>
          <p>Because a license is a digital key delivered immediately, and you can test the paid feature for free first, purchases are not refundable once completed.</p>
          <p>Nothing in this policy limits consumer refund rights that cannot be waived under the laws where you live.</p>
        </>
      ),
    },
    {
      h: "Exceptions",
      body: (
        <>
          <p>
            Email {mail} with the email address you paid with or your order ID if you were charged twice, hit a billing error, or a plugin stopped working because of a technical issue on my side that I cannot fix. I will review it and issue a refund through Creem within 2 business days. It usually appears in 5 to 10 business days, depending on your bank.
          </p>
          <p>When a refund is issued, the license key is deactivated.</p>
        </>
      ),
    },
    {
      h: "Cancellation",
      body: (
        <p>
          A license is a single payment, not a subscription. Nothing renews and you won't be charged again, so there's nothing to cancel. To stop using a plugin, remove it from Figma. To move your key to a different device, email me and I'll free up a slot.
        </p>
      ),
    },
    {
      h: "Before a Chargeback",
      body: <p>Please email me first. A refund is faster for you than a dispute through your bank, and I'll never argue with a fair request.</p>,
    },
    { h: "Free Use", body: <p>Free plans and free imports have no payment, so there's nothing to refund.</p> },
  ],
};

const SUPPORT: Doc = {
  path: `${LEGAL_BASE}/support`,
  title: "Support and Contact",
  intro: <p>I make {BOTH} myself, so your email comes straight to me. I reply within 2 business days, usually sooner.</p>,
  sections: [
    {
      h: "Email",
      body: (
        <>
          <p className="!mt-0">
            <CopyEmail
              email={SUPPORT_EMAIL}
              icon={<Mail className="h-4 w-4" />}
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-zinc-950 px-6 text-base font-medium leading-[1.6] text-white no-underline transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            />
          </p>
          <p>Say which plugin it's about. Include the email you paid with or your order ID if it's about a license. For an error, use the plugin's Copy Error button and paste what it copies.</p>
        </>
      ),
    },
    {
      h: "Common Fixes",
      body: (
        <ul>
          <li><b>The key won't activate.</b> Copy the whole key from your receipt email, with no spaces. Each key works on {DEVICES} devices, so if you've used both, email me to free one.</li>
          <li><b>{ALA_NAME}'s free frames say they're paused.</b> Your computer's clock moved back. They come back once the clock passes the latest time the plugin saw.</li>
          <li><b>A license went back to free after a trip.</b> The plugin checks your key with Creem from time to time. Open it while online and it checks again on its own.</li>
          <li><b>An {XD_NAME} import needs fixes.</b> Open the “Needs a look” report and click an item to zoom to that layer. If something still looks wrong, send me a screenshot of the XD screen and the Figma result.</li>
          <li><b>The result isn't what I expected.</b> Undo reverts the layout. Send me a screenshot of the frame before and after, and I'll look into it.</li>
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
            ["Products", `${BOTH}, Figma plugins`],
            ["Seller", `${SELLER}, individual`],
            ["Location", SELLER_LOCATION],
            ["Email", SUPPORT_EMAIL],
            [`${ALA_NAME} Price`, `Free plan, or Pro for ${PRICE} USD paid once`],
            ...(XD_LIVE ? [[`${XD_NAME} Price`, `Free imports, Auto Layout for ${XD_PRICE} USD paid once`]] : []),
            ["Payments", "Creem, merchant of record"],
            ["Websites", "viknesh.me/unmess and viknesh.me/xd-to-figma"],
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
      <AlaTopBar {...props} current={null} />
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 pb-24 pt-28 sm:px-6 sm:pt-36 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <p className="text-xs font-medium leading-[1.6] text-zinc-500 dark:text-zinc-400">{BOTH}</p>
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
                        "block rounded-lg px-3 py-1 text-xs leading-[1.6] transition-colors lg:rounded-lg lg:text-sm",
                        current
                          ? "bg-zinc-950 font-medium text-white dark:bg-white dark:text-zinc-950"
                          : "text-zinc-600 ring-1 ring-zinc-950/10 hover:text-zinc-950 lg:ring-0 dark:text-zinc-400 dark:ring-white/10 dark:hover:text-white",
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
          <h1 className="text-[32px] font-semibold leading-[1.5] sm:text-[48px]">{doc.title}</h1>
          <p className="mt-2 text-xs leading-[1.6] text-zinc-500 dark:text-zinc-400">
            {BOTH} · Last updated {doc.updated ?? LEGAL_UPDATED}
          </p>
          <div className="mt-8 text-base leading-[1.6] text-zinc-700 dark:text-zinc-300 [&_p+p]:mt-4">{doc.intro}</div>
          {doc.sections.map((s) => (
            <section key={s.h} className="mt-10 border-t border-zinc-200/80 pt-8 dark:border-zinc-800/80">
              <h2 className="text-xl font-semibold leading-[1.5]">{s.h}</h2>
              <div className="mt-4 space-y-4 text-base leading-[1.6] text-zinc-600 dark:text-zinc-400 [&_b]:font-semibold [&_b]:text-zinc-900 dark:[&_b]:text-zinc-100 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                {s.body}
              </div>
            </section>
          ))}
        </article>
      </main>
      <AlaFooter onNavigatePath={onNavigatePath} onBackHome={onBackHome} shared />
    </div>
  );
}

export const AlaTerms = (p: AlaPageProps) => <LegalPage doc={TERMS} {...p} />;
export const AlaPrivacy = (p: AlaPageProps) => <LegalPage doc={PRIVACY} {...p} />;
export const AlaRefunds = (p: AlaPageProps) => <LegalPage doc={REFUNDS} {...p} />;
export const AlaSupport = (p: AlaPageProps) => <LegalPage doc={SUPPORT} {...p} />;
