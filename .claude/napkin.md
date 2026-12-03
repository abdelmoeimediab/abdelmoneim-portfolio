# Napkin: Abdelmoneim portfolio

## Mistakes
- Portrait effects that warp, zoom or slice the owner's face (lens zoom, liquid, slices) were rejected: "مبوظ ملامحي".
- Certifications as a vertical list were rejected; he wanted a horizontal strip.
- Arabic "و" glued to an English <bdi> term rendered as "Multimediag" and split the term across lines.

## Do instead
- Portrait: halftone / reveal / slight tilt only; never distort the face.
- Lists of credentials or items: a horizontal, draggable card strip.
- Arabic copy: "و <bdi dir="ltr">Term</bdi>" with a space; English terms inside Arabic p/li never wrap (CSS nowrap).
- Show every change locally first; push to GitHub/Vercel only when he says "طبّق".
- Reply in Egyptian Arabic when he writes Arabic.
