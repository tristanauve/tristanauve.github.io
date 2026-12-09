# My Work media guide

The gallery uses replaceable local thumbnail files and prepared project-media slots.

## 1. Replace the project-card thumbnails

The gallery currently uses four SVG placeholders:

- `Thumbnails/showreel-2026.svg`
- `Thumbnails/deathtrip.svg`
- `Thumbnails/logo-animation.svg`
- `Thumbnails/remembrance.svg`

To use your own image:

1. Put the image in `Media/Projects/Thumbnails/`.
2. Open `myWork.html`.
3. Find the matching project card and change its `<img src="...">` to your new filename.
4. Use landscape images where possible. The gallery crops them to a 4:3 frame with `object-fit: cover`.

JPG, PNG, WebP and SVG are supported. Keep the `alt` text meaningful.

## 2. Add video embeds later

The project detail content is stored in HTML `<template>` elements in `myWork.html`. Templates do not display or load their media yet; they are prepared for Phase 2, when the expanding project overlay is implemented.

Search for `data-media-slot` to find each location:

- `showreel-video`
- `deathtrip-main-video`
- `deathtrip-social-video`
- `logo-animation-video`
- `remembrance-game`

For YouTube, replace the relevant placeholder with an iframe using this format:

```html
<iframe
    src="https://www.youtube-nocookie.com/embed/YOUR_VIDEO_ID"
    title="Descriptive video title"
    loading="lazy"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
    allowfullscreen>
</iframe>
```

Replace `YOUR_VIDEO_ID` with the ID from the YouTube URL. Use the video ID, not the normal watch-page URL, in the iframe `src`.

For a local video file, use a `<video controls playsinline preload="metadata">` element and point its `<source>` to a file in `Media/Projects/`.

## 3. Game embed

The Remembrance template preserves the existing itch.io embed. When you have a different build or embed URL, replace the iframe `src` in `project-template-remembrance`.

## 4. Current scope

Phase 1 delivers the responsive project gallery, replaceable thumbnails, darker global dark theme, and prepared project content/media slots. The cards are not connected to the expanding overlay yet; that is the next implementation phase.

## Phase 3: Deathtrip images
Put your three images in Media/Projects/ (or use your own paths). In myWork.html, find deathtrip-image-1, deathtrip-image-2 and deathtrip-image-3. Replace the inner project-media-placeholder div in each slot with e.g. `<img src="Media/Projects/deathtrip-01.jpg" alt="Describe your image" loading="lazy">`. Update each figcaption to describe the actual image. The first slot is wide; the other two are 4:3. Images crop to fit; change object-fit to contain if needed. The social video slot assumes a vertical 9:16 edit; change its aspect-ratio if your edit is horizontal.
