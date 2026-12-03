# Napkin: Abdelmoneim portfolio

## Mistakes
- Portrait effects that warp, zoom or slice the owner's face (lens zoom, liquid, slices) were rejected: "مبوظ ملامحي".
- Certifications as a vertical list were rejected; he wanted a horizontal strip.
- Arabic "و" glued to an English <bdi> term rendered as "Multimediag" and split the term across lines.

- Dark mode was flattened (no glow/glass) to follow the generic rules; he wanted his glossy teal-glow dark mode back.

## Do instead
- Portrait: halftone / reveal / slight tilt only; never distort the face.
- Lists of credentials or items: a horizontal, draggable card strip.
- Arabic copy: "و <bdi dir="ltr">Term</bdi>" with a space; English terms inside Arabic p/li never wrap (CSS nowrap).
- Show every change locally first; push to GitHub/Vercel only when he says "طبّق".
- Reply in Egyptian Arabic when he writes Arabic.
- Dark mode: keep his glossy version (teal glows, glass header, gradient footer). His own choice beats the generic no-glow rule (style tier 1).
- New Drive work: run the probe (type + size per file), posters via tools/fetch-posters.js, then compress posters to 540px JPEG.
