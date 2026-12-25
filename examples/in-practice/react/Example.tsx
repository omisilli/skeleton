"use client";

import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { initImage } from "@plusguard/image";
import { initLoadingProgress, startLoading } from "@plusguard/loading-progress";
import { initScrollbar } from "@plusguard/scrollbar";
import "lenis/dist/lenis.css";
import "@plusguard/image/index.css";
import "@plusguard/skeleton/index.css";
import "@plusguard/loading-progress/index.css";
import "@plusguard/scrollbar/index.css";
import "../example.css";
// Demo only: the box at the top left. On a site, leave both out.
import { DemoWait, readWait } from "./DemoWait";
import "../demo.css";

/*
 * skeleton, in practice: the same page as examples/react, the way we would
 * build it on a site — with our other packages doing their part.
 *
 *   loading-progress   the line along the top until the cards are here
 *   image              the grey after skeleton's, until each file is there
 *   scrollbar, Lenis   Plus Scroll: the page's scroll and its bar — what we
 *                      recommend; the page works the same without them
 *
 * And every picture a <picture>: AVIF where the browser takes it, JPEG where
 * not, and of either the file as wide as the picture is on this screen.
 *
 * On the skeleton every site of ours has: .pg-body > .pg-bodyUp +
 * .pg-bodyDown.
 *
 * Next (App Router). Mount once, high in the tree — the root layout:
 *
 *   <body>
 *       <LoadingLine />
 *       <PlusGuard />
 *       <SmoothScroll />
 *       <PageBar />
 *       <div className="pg-body">…</div>
 *   </body>
 *
 * There Next decides when the grey shows and goes, with no client code: a
 * loading.tsx beside the page, or <Suspense> around a part of it —
 *
 *   <Suspense fallback={<VideoGridSkeleton />}>
 *       <Videos />          an async Server Component that awaits its data
 *   </Suspense>
 *
 * This page waits on a timer in the browser instead, as the static one does,
 * so it runs anywhere.
 *
 * suppressHydrationWarning: image writes data-pg-image-state as soon as an image
 * loads — before React hydrates it, if it loads first. On Next,
 * loading-progress wants to hear of a route change as well: doneLoading(), in
 * its README.
 */
export function PlusGuard() {
    useEffect(() => {
        const stops = [initLoadingProgress(), initImage(), initScrollbar()];
        return () => stops.reverse().forEach((stop) => stop());
    }, []);
    return null;
}

/* Written "loading": it runs from the first paint, and fills once the page has
   loaded and nothing on it is aria-busy any more. */
export function LoadingLine() {
    return <div data-pg-loading-progress="" data-pg-loading-progress-state="loading" suppressHydrationWarning />;
}

/* Plus Scroll, recommended: Lenis and our own bar. Either works without the
   other. autoToggle stops Lenis while something locks the page. */
export function SmoothScroll() {
    return (
        <ReactLenis root options={{ autoToggle: true }}>
            <BarPress />
        </ReactLenis>
    );
}

/* The bar taken hold of: a glide still running stops there. */
function BarPress() {
    const lenis = useLenis();
    useEffect(() => {
        if (!lenis) return;
        const onPress = (e: PointerEvent) => {
            if ((e.target as Element).closest('[data-pg-scrollbar=""]')) lenis.scrollTo(lenis.scroll, { immediate: true });
        };
        addEventListener("pointerdown", onPress, true);
        return () => removeEventListener("pointerdown", onPress, true);
    }, [lenis]);
    return null;
}

/* Left out, the browser's own bar shows. */
export function PageBar() {
    return (
        <div data-pg-scrollbar="">
            <div data-pg-scrollbar-grip="">
                <div data-pg-scrollbar-thumb="" />
            </div>
        </div>
    );
}

/* The server, played by a timer: on a site, a fetch. It takes as long as the box
   at the top left says. */
const server = () => new Promise<void>((done) => setTimeout(done, readWait()));

/* Is what was asked for here yet? null asks for nothing. Asked for something else
   before it came, only the last counts. The line at the top runs meanwhile. */
function useServer(asked: string | null): boolean {
    const [came, setCame] = useState<string | null>(null);
    useEffect(() => {
        if (asked === null) return;
        let gone = false;
        const done = startLoading();
        server().then(() => {
            done();
            if (!gone) setCame(asked);
        });
        return () => {
            gone = true;
            done();
        };
    }, [asked]);
    return asked !== null && came === asked;
}

/* ---------- The cards ---------- */

export type Video = { cover: string; title: string; channel: string };

export const VIDEOS: Video[] = [
    { cover: "horse-01", title: "A white horse at full gallop through the evening light", channel: "Open Fields" },
    { cover: "horse-02", title: "Meeting a curious bay under a cloudy summer sky", channel: "Stable Notes" },
    { cover: "horse-03", title: "High pastures: a chestnut against the snow line", channel: "Open Fields" },
    { cover: "horse-04", title: "First weeks of a foal, from wobble to trot", channel: "Young Ones" },
    { cover: "horse-05", title: "A black foal in spring grass", channel: "Young Ones" },
    { cover: "horse-06", title: "Sunset on the beach, saddled and waiting", channel: "Shorelines" },
];

/*
 * The stand-in: the card's own layout, every part a skeleton. The text
 * lines carry the same classes as the real title and channel — the same
 * font and line-height, so the same height to the pixel, and nothing below
 * moves when the cards arrive.
 *
 *   .cover { aspect-ratio: 16 / 9; border-radius: 0.6rem; }
 *   .title { font-size: 0.9rem; font-weight: 600; line-height: 1.35; }
 *   .channel { font-size: 0.8rem; }
 */
export function VideoGridSkeleton({ count = 6 }: { count?: number }) {
    return (
        <div className="cards" aria-busy="true" aria-label="Loading videos">
            {Array.from({ length: count }, (_, i) => (
                <div key={i} className="card" aria-hidden="true">
                    <div className="cover" data-pg-skeleton />
                    <div className="meta">
                        <div data-pg-skeleton="circle" style={{ width: "2.25rem" }} />
                        <div className="lines">
                            <div data-pg-skeleton="text" className="title" style={{ "--pg-skeleton-lines": 2 } as CSSProperties} />
                            <div data-pg-skeleton="text" className="channel" style={{ "--pg-skeleton-last": "40%" } as CSSProperties} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

/* The static example's, in public/images/: horse-01-320.avif, horse-01-320.jpg … */
const files = (name: string, type: "avif" | "jpg") =>
    [320, 480, 800].map((w) => `/images/${name}-${w}.${type} ${w}w`).join(", ");

/* How wide a cover is drawn. "auto" first: Chrome measures a lazy one itself; the
   others read on. */
const SIZES = "auto, (min-width: 64rem) 20rem, (min-width: 48rem) 33vw, (min-width: 40rem) 50vw, calc(100vw - 2rem)";

function Cover({ name }: { name: string }) {
    return (
        <picture>
            <source type="image/avif" srcSet={files(name, "avif")} sizes={SIZES} />
            <img
                data-pg-image
                suppressHydrationWarning
                loading="lazy"
                src={`/images/${name}-480.jpg`}
                srcSet={files(name, "jpg")}
                sizes={SIZES}
                width={800}
                height={533}
                alt=""
            />
        </picture>
    );
}

/*
 * The real grid. Two lines of title, always, as YouTube does: a one-line
 * title keeps the room its skeleton took, and a long one stops at two.
 *
 *   article .title { display: -webkit-box; -webkit-box-orient: vertical;
 *                    -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; min-height: 2lh; }
 */
export function VideoGrid({ videos }: { videos: Video[] }) {
    return (
        <div className="cards" aria-busy="false" aria-label="Videos">
            {videos.map((v) => (
                <article key={v.cover} className="card">
                    <div className="cover pg-imageGroup" data-pg-image-frame>
                        <Cover name={v.cover} />
                    </div>
                    <div className="meta">
                        <span className="avatar">{v.channel[0]}</span>
                        <div className="lines">
                            <h3 className="title">{v.title}</h3>
                            <p className="channel">{v.channel}</p>
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );
}

/* 1 · Before the data, then the cards. "Load again" asks once more: the grey,
   and the line along the top. */
export function Videos() {
    const [round, setRound] = useState(0);
    const ready = useServer(`videos ${round}`);
    return (
        <>
            <button type="button" onClick={() => ready && setRound(round + 1)}>
                Load again
            </button>
            {ready ? <VideoGrid videos={VIDEOS} /> : <VideoGridSkeleton count={VIDEOS.length} />}
        </>
    );
}

/* 2 · The shapes: a box takes the size you give it, a circle a width, text
   a line count and the font of the text it stands in for. */
export function Shapes() {
    return (
        <div className="shapes">
            <figure>
                <div data-pg-skeleton style={{ aspectRatio: "16 / 9" }} />
                <figcaption>
                    <code>data-pg-skeleton</code> · a box, 16/9
                </figcaption>
            </figure>
            <figure>
                <div data-pg-skeleton="circle" style={{ width: "4rem" }} />
                <figcaption>
                    <code>=&quot;circle&quot;</code> · width 4rem
                </figcaption>
            </figure>
            <figure>
                <div data-pg-skeleton="text" style={{ "--pg-skeleton-lines": 3 } as CSSProperties} />
                <figcaption>
                    <code>=&quot;text&quot;</code> · <code>--pg-skeleton-lines: 3</code>
                </figcaption>
            </figure>
            <figure>
                <div data-pg-skeleton="text" style={{ fontSize: "1.75rem", "--pg-skeleton-last": "100%" } as CSSProperties} />
                <figcaption>A heading: a bigger font, one full line</figcaption>
            </figure>
            <figure>
                <div data-pg-skeleton style={{ height: "2.5rem", width: "8rem", "--pg-skeleton-radius": "999px" } as CSSProperties} />
                <figcaption>
                    A pill-shaped button: <code>--pg-skeleton-radius</code>
                </figcaption>
            </figure>
            <figure>
                <div data-pg-skeleton style={{ height: "4rem", "--pg-skeleton-color": "rgb(47 91 234 / 0.15)" } as CSSProperties} />
                <figcaption>
                    Your own grey: <code>--pg-skeleton-color</code>
                </figcaption>
            </figure>
        </div>
    );
}

/* The example page, as the static one: the same sections, in the same
   order. */
export default function InPractice() {
    // A site has both on: the switches are the example's.
    const [lenis, setLenis] = useState(true);
    const [bar, setBar] = useState(true);
    return (
        <>
            {/* Demo only: how long the made-up server takes. */}
            <DemoWait />
            <LoadingLine />
            <PlusGuard />
            {lenis && <SmoothScroll />}
            {bar && <PageBar />}
            <div className="pg-body">
                <div className="pg-bodyUp">
                    <main>
                        <header>
                            <h1>skeleton</h1>
                            <p>
                                Grey boxes, circles and lines that stand in for content that has not arrived yet — the way YouTube
                                shows its page before the videos load. CSS only: what decides when they go is your code (or
                                Next&apos;s <code>loading.tsx</code>).
                            </p>
                            <p>
                                The same page as the example, with our other packages at work: loading-progress,
                                image and scrollbar. The cards come from a made-up server: skeleton&apos;s grey
                                first, then image&apos;s in the same place while each file loads, then the
                                picture. The shapes and the table are in the page itself, and wait for nothing.
                            </p>
                            <div className="switches">
                                <SchemeSwitch />
                                <Switch label="Smooth scroll" on="Lenis" off="Without" value={lenis} set={setLenis} />
                                <Switch label="Scrollbar" on="Our scrollbar" off="Browser's" value={bar} set={setBar} />
                            </div>
                        </header>

                        <section>
                            <h2>Before the data, then the cards</h2>
                            <p>
                                The cards take as long to &quot;arrive&quot; as the box at the top left says;
                                until then, their skeleton — the same layout, drawn in grey, the same height to
                                the pixel, so nothing below moves. Then each cover&apos;s image loads under the{" "}
                                <code>image</code> package, whose grey is the same, so the hand-over is not
                                seen. The line along the top runs until the cards are here.
                            </p>
                            <Videos />
                        </section>

                        <section>
                            <h2>Shapes</h2>
                            <p>
                                A box takes the size you give it. A circle takes a width. Text takes a line count and the font of
                                the text it stands in for — it is exactly as tall — and its last line stops short, as text does.
                            </p>
                            <Shapes />
                        </section>

                        <section>
                            <h2>skeleton or image</h2>
                            <table>
                                <tbody>
                                    <tr>
                                        <th />
                                        <th>skeleton</th>
                                        <th>image</th>
                                    </tr>
                                    <tr>
                                        <th>Known yet</th>
                                        <td>Nothing: which picture, which title, how many</td>
                                        <td>The picture&apos;s address — only the file is on its way</td>
                                    </tr>
                                    <tr>
                                        <th>Stands in for</th>
                                        <td>The whole card: cover, avatar, title lines</td>
                                        <td>One picture</td>
                                    </tr>
                                    <tr>
                                        <th>Goes when</th>
                                        <td>Your data arrives and the real markup replaces it</td>
                                        <td>The file has loaded</td>
                                    </tr>
                                </tbody>
                            </table>
                            <p style={{ marginTop: "1rem" }}>
                                Each works alone. Together, one after the other, they cover a card from the first moment to the last
                                pixel.
                            </p>
                        </section>
                    </main>
                </div>
                <div className="pg-bodyDown">
                    <footer className="foot">@plusguard/skeleton</footer>
                </div>
            </div>
        </>
    );
}

/* ---------- The example's own: its switches ---------- */

type SwitchProps = { label: string; on: string; off: string; value: boolean; set: (value: boolean) => void };

function Switch({ label, on, off, value, set }: SwitchProps) {
    return (
        <div className="scheme" role="group" aria-label={label}>
            <button type="button" aria-pressed={value} onClick={() => set(true)}>
                {on}
            </button>
            <button type="button" aria-pressed={!value} onClick={() => set(false)}>
                {off}
            </button>
        </div>
    );
}

/* ---------- The example's own: the colour scheme, one for every example ---- */

function useScheme() {
    const value = useSyncExternalStore(
        listen,
        () => localStorage.getItem("pg-example-scheme") || "system",
        () => "system",
    );
    const set = (next: string) => {
        localStorage.setItem("pg-example-scheme", next);
        dispatchEvent(new Event("pg-example:kept"));
    };
    return [value, set] as const;
}
function listen(changed: () => void) {
    addEventListener("storage", changed);
    addEventListener("pg-example:kept", changed);
    return () => {
        removeEventListener("storage", changed);
        removeEventListener("pg-example:kept", changed);
    };
}

function SchemeSwitch() {
    const [choice, setChoice] = useScheme();
    // Before the paint, not after it: no flash of the other one.
    useLayoutEffect(() => {
        const system = matchMedia("(prefers-color-scheme: dark)");
        const apply = () => {
            const dark = choice === "dark" || (choice === "system" && system.matches);
            document.documentElement.dataset.scheme = dark ? "dark" : "light";
        };
        apply();
        system.addEventListener("change", apply);
        return () => system.removeEventListener("change", apply);
    }, [choice]);
    return (
        <div className="scheme" role="group" aria-label="Colour scheme">
            {["system", "light", "dark"].map((c) => (
                <button key={c} type="button" aria-pressed={c === choice} onClick={() => setChoice(c)}>
                    {c[0].toUpperCase() + c.slice(1)}
                </button>
            ))}
        </div>
    );
}
