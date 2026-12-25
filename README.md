# skeleton

Grey boxes, circles and lines that stand in for content that has not
arrived yet — the way YouTube draws its page before the videos load. One
stylesheet, no JavaScript, no dependencies; the same markup in a Next
`loading.tsx` and on a static page.

```html
<article aria-busy="true">
    <div data-pg-skeleton style="aspect-ratio: 16 / 9"></div>
    <div data-pg-skeleton="circle" style="width: 2.5rem"></div>
    <div data-pg-skeleton="text" class="title" style="--pg-skeleton-lines: 2"></div>
</article>
```

```sh
npm install @plusguard/skeleton
```

```ts
import "@plusguard/skeleton/index.css";
```

Or from CSS, which lets you pick the cascade layer:

```css
@import "@plusguard/skeleton/index.css" layer(components);
```

### Without a build step

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@plusguard/skeleton@2.0.3/index.css" />
```

Pin the version (`@2.0.1`) on a live site. A pinned URL never changes;
`@1` follows the newest 1.x release.

## skeleton or image

Two kinds of waiting, two packages. They work alone, and one after the
other they cover a card from the first moment to the last pixel.

|                  | skeleton                                          | [image](https://github.com/omisilli/image)            |
| ---------------- | ------------------------------------------------- | ----------------------------------------------------- |
| Known yet        | Nothing — which picture, which title, how many    | The picture's address; only the file is on its way    |
| Stands in for    | A whole card: cover, avatar, title lines          | One picture                                           |
| Drawn as         | Grey boxes, circles and lines, with a shimmer     | A grey ground under the `<img>`                       |
| Goes when        | Your data arrives and real markup replaces it     | The file has loaded — or failed, and the grey stays   |
| Needs JavaScript | No — Next's Suspense, or your fetch, swaps it out | Yes, a little, to tell loaded from failed             |

In order, on a page like YouTube's:

1. **skeleton** — the page is open, the list of videos is not: grey cards.
2. The list arrives; the real cards replace the skeleton.
3. **image** — each cover's file is still downloading: the same grey,
   under the picture, until it is there.

Both greys are the same half-tone by default, so step 2 is not seen. If
you change one (`--pg-skeleton-color`, `--pg-image-placeholder`), change
the other too.

Pages whose text comes in the HTML — server-rendered, static — have
nothing to wait for and need no skeleton; their images still use `image`.
A skeleton is for content fetched after the page: a list, search
results, "load more", data from an API.

## With loading-progress

[loading-progress](https://github.com/omisilli/loading-progress) is the
thin bar along the top of the page; skeleton is the grey cards below it.
Together they are YouTube's page while it loads: the bar creeps, the cards
stand in — and the bar fills only once the cards have gone.

The link between them is `aria-busy="true"`, which goes on a skeleton's
part anyway, for screen readers (see [Screen readers](#screen-readers)):
the bar waits for nothing on the page to be `aria-busy` before it fills.
Nothing else connects them — neither package knows the other, and each
works alone.

```html
<div data-pg-loading-progress data-pg-loading-progress-state="loading"></div>

<section aria-busy="true" aria-label="Loading videos">
    <div data-pg-skeleton style="aspect-ratio: 16 / 9"></div>
    …
</section>
```

## Shapes

| Attribute                  | Draws                                                              |
| -------------------------- | ------------------------------------------------------------------ |
| `data-pg-skeleton`         | A box. Give it a size: `aspect-ratio`, a `height`, or let a grid stretch it. At least `1em` tall |
| `data-pg-skeleton="circle"` | A circle, `2.5rem` wide unless you set a `width`. Stays round in a flex row |
| `data-pg-skeleton="text"`  | Lines of text, exactly as tall as the real text: lines × its line-height. The last line stops short |

### Nothing moves when the content arrives

A `text` is `--pg-skeleton-lines` × `1lh` tall — the line-height of its own
font. Give it the same class as the text it stands in for, and the real
text takes the same room to the pixel:

```html
<!-- Waiting -->
<div data-pg-skeleton="text" class="title" style="--pg-skeleton-lines: 2"></div>

<!-- Arrived: the same class, the same height -->
<h3 class="title">A white horse at full gallop</h3>
```

Real text can still run to fewer or more lines than the skeleton drew. Fix
the real one to the same count, as YouTube does with its titles:

```css
article .title {
    line-clamp: 2; /* with -webkit-line-clamp, display: -webkit-box */
    min-height: 2lh; /* a one-line title keeps the room of two */
}
```

Give boxes and circles the size of what replaces them — the same
`aspect-ratio`, the same width — and the card as a whole does not move.

```html
<!-- A heading: bigger font, one full line -->
<div data-pg-skeleton="text" class="text-3xl [--pg-skeleton-last:100%]"></div>

<!-- A pill-shaped button -->
<div data-pg-skeleton class="h-10 w-32 [--pg-skeleton-radius:999px]"></div>
```

## CSS variables

Set them anywhere above the element — on `:root` for the site, in media
queries, or with Tailwind's `[--…]`.

| Variable               | Default                   | Meaning                                                   |
| ---------------------- | ------------------------- | --------------------------------------------------------- |
| `--pg-skeleton-color`  | `rgb(127 127 127 / 0.15)` | The grey — suits light and dark themes; image's grey too  |
| `--pg-skeleton-shine`  | `rgb(127 127 127 / 0.15)` | The shimmer's band over the grey: darker on a light page, lighter on a dark one |
| `--pg-skeleton-radius` | `0.5rem`                  | Corners of a box                                          |
| `--pg-skeleton-lines`  | `1`                       | How many lines a `text` draws                             |
| `--pg-skeleton-line`   | `0.6lh`                   | A bar's thickness, centred in each line                   |
| `--pg-skeleton-last`   | `60%`                     | The last line's width                                     |

The space between bars is not set: it is whatever the line-height leaves,
as between real lines.

Every rule is at zero weight (`:where`), so a class of yours wins — but a
`background` shorthand of yours also removes the shimmer; set
`background-color` instead.

With reduced motion asked for, there is no shimmer — the grey stays still.

## With Next

Next decides **when**: `loading.tsx` beside a page, or `<Suspense>` around
a part of it, shows the fallback the moment the page opens, streams the
real content in when the server has it, and swaps it — on page loads and
on navigation. skeleton draws **what** is shown meanwhile. No client code.

```tsx
// app/videos/loading.tsx
export default function Loading() {
    return <VideoGridSkeleton />;
}
```

```tsx
// One part of a page
<Suspense fallback={<VideoGridSkeleton />}>
    <VideoGrid />
</Suspense>
```

See [`examples/react/Example.tsx`](examples/react/Example.tsx): the same page
as the static example — the cards (a timer stands in for the fetch, with
"Load again"), the shapes and the table — with the Next wiring above in
its comments.

## On a static page

Your fetch decides when: put the skeleton in the HTML, and replace it with
the real markup once the data is in.

```js
list.setAttribute("aria-busy", "true");
list.innerHTML = cardSkeleton.repeat(6);

const videos = await (await fetch("/api/videos")).json();
list.innerHTML = videos.map(card).join("");
list.setAttribute("aria-busy", "false");
```

See [`examples/static/index.html`](examples/static/index.html) — the cards,
every shape, and the hand-over to image.

## From 1.x

`--pg-skeleton-gap` is gone, and `--pg-skeleton-line` is now a bar's
thickness inside each line rather than the line's height: a `text` takes
its height from its line-height, so it matches the text it stands in for.
Give the skeleton the same class as that text.

## Screen readers

The grey shapes are empty and are not read out. Put `aria-busy="true"` on
the part that is loading — it tells screen readers that part is still
coming — and `"false"` (or remove it) when the content is in. A short `aria-label` such as "Loading
videos" says what is coming.

## In practice, with our other packages

The same page once more, the way we would build it on a site — start from
this one: [`examples/in-practice/static`](examples/in-practice/static/index.html),
[`examples/in-practice/react`](examples/in-practice/react/Example.tsx), and
the look they share, [`example.css`](examples/in-practice/example.css).

| Package            | What it does there                                                 |
| ------------------ | ------------------------------------------------------------------ |
| `loading-progress` | The line along the top, until nothing on the page is `aria-busy`   |
| `image`            | The grey after skeleton's, in the same place, until each file is there |
| `scrollbar`, Lenis | The page's scroll and its bar; skeleton needs to know of neither   |

- **The grey is in the HTML itself**, not written by a script: it is there from
  the first paint.
- **Only what is fetched waits.** The cards are grey; the shapes and the table
  come with the page, and have no skeleton.
- **Asked for again** — "Load again" — the grey comes back and the line runs
  once more: `startLoading()`, and the function it returns when the cards are in.
- **Every picture is a `<picture>`:** AVIF and JPEG, with `srcset` and `sizes`.

Lenis with our own bar is what we recommend, and what the page opens with;
two switches at its top show it without either. It stands on the skeleton
every site of ours has — the page in `.pg-bodyUp`, the footer in
`.pg-bodyDown`, both in `.pg-body`.

The box at the top left is the example's, not the page's: how long the
made-up server takes, from 0 to 5 seconds. On a site, leave out its files —
`demo.css`, `static/demo.js` and `react/DemoWait.tsx`.
