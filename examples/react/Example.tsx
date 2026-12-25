"use client";

import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import "@plusguard/skeleton/index.css";
import { initImage } from "@plusguard/image";
import "@plusguard/image/index.css";

/*
 * skeleton is CSS only: it draws the stand-in, and what decides when it
 * goes is your code. With Next that is Next's — a loading.tsx beside a
 * page, or a <Suspense> around a part of it, shows its fallback while the
 * server waits for the data, and swaps the real content in when it
 * arrives. No client code anywhere:
 *
 *   app/videos/loading.tsx    export default function Loading() {
 *                                 return <VideoGridSkeleton />;
 *                             }
 *   app/videos/page.tsx       export default async function Page() {
 *                                 const videos = await getVideos();
 *                                 return <VideoGrid videos={videos} />;
 *                             }
 *
 * or, for one part of a page:
 *
 *   <Suspense fallback={<VideoGridSkeleton />}>
 *       <Videos />          an async Server Component that awaits its data
 *   </Suspense>
 *
 * This page waits on a timer instead, as the static one does, so it runs
 * anywhere. The covers use the image package: once the data is here, its
 * grey — the same grey — stands in until each file has loaded. Mount
 * ImageInit once, in the root layout.
 */
export function ImageInit() {
    useEffect(() => initImage(), []);
    return null;
}

export type Video = { cover: string; title: string; channel: string };

export const VIDEOS: Video[] = [
    { cover: "/images/horse-01.jpg", title: "A white horse at full gallop through the evening light", channel: "Open Fields" },
    { cover: "/images/horse-02.jpg", title: "Meeting a curious bay under a cloudy summer sky", channel: "Stable Notes" },
    { cover: "/images/horse-03.jpg", title: "High pastures: a chestnut against the snow line", channel: "Open Fields" },
    { cover: "/images/horse-04.jpg", title: "First weeks of a foal, from wobble to trot", channel: "Young Ones" },
    { cover: "/images/horse-05.jpg", title: "A black foal in spring grass", channel: "Young Ones" },
    { cover: "/images/horse-06.jpg", title: "Sunset on the beach, saddled and waiting", channel: "Shorelines" },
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
                <div key={i} className="card">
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
                        <img data-pg-image suppressHydrationWarning src={v.cover} width={800} height={533} alt="" />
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

/* 1 · Before the data, then the cards: 1.5 seconds of skeleton, standing in
   for a fetch, then the cards. "Load again" starts over. */
export function Videos({ wait = 1500 }: { wait?: number }) {
    const [round, setRound] = useState(0);
    const [videos, setVideos] = useState<Video[] | null>(null);
    useEffect(() => {
        setVideos(null);
        const t = setTimeout(() => setVideos(VIDEOS), wait);
        return () => clearTimeout(t);
    }, [round, wait]);
    return (
        <>
            <button type="button" onClick={() => setRound((r) => r + 1)}>
                Load again
            </button>
            {videos ? <VideoGrid videos={videos} /> : <VideoGridSkeleton count={VIDEOS.length} />}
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
export default function Example() {
    return (
        <main>
            <ImageInit />
            <header>
                <h1>skeleton</h1>
                <p>
                    Grey boxes, circles and lines that stand in for content that has not arrived yet — the way YouTube
                    shows its page before the videos load. CSS only: what decides when they go is your code (or
                    Next&apos;s <code>loading.tsx</code>).
                </p>
                <SchemeSwitch />
            </header>

            <section>
                <h2>Before the data, then the cards</h2>
                <p>
                    The cards take 1.5 seconds to &quot;arrive&quot;; until then, their skeleton — the same layout, drawn
                    in grey, the same height to the pixel, so nothing below moves. Then each cover&apos;s image loads under
                    the <code>image</code> package, whose grey is the same, so the hand-over is not seen.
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
