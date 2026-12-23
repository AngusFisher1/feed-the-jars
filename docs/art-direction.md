# Art direction

Chunky painted toys on a card table, late at night, under one warm lamp. Flat vector shapes with
simple, deliberate shading. Funny and a little grubby, never cute-corporate.

This applies to every drawing in the game and on `/welcome/`. The examples show the rules, not
finished art: the goblin and jar in them are sketches.

## Rules

### 1. One light, from the upper left

Every object gets three tones: its base color, one darker shape on the lower right, and one small
highlight on the upper left. No more than that.

<img src="art/1-three-tones.svg" alt="A green ball with one darker crescent on the lower right and one short highlight on the upper left">

### 2. Shade with color

Shadows shift toward blue-green and highlights toward warm yellow. Never shade by laying transparent
black over a color, which turns it muddy. Left is right, right is wrong.

<img src="art/2-shadow-color.svg" alt="Two green balls. The left one has a cool green shadow; the right one has a dull brown-green shadow">

### 3. Things touch the table

Anything resting on a surface has a flat contact shadow directly under it. Nothing floats
unless it's being dragged or thrown.

<img src="art/3-contact-shadow.svg" alt="An orange chip lying on a dark oval shadow">

### 4. No outlines, except glass

<img src="art/4-glass-only-outline.svg" alt="A glass jar drawn with a pale edge, half full of chips that have no outlines">

### 5. Rounded, heavy at the bottom, slightly uneven

Avoid perfect circles, plain ellipses and mirror symmetry in characters. Left is wrong, right is right.

<img src="art/5-uneven-shapes.svg" alt="On the left, a symmetrical oval with two triangle ears. On the right, a goblin with a lopsided head and one nicked ear">

### 6. Three levels of detail

- Under 48px: silhouette and eyes only.
- 48 to 160px: the default drawing.
- Over 160px: may add texture such as warts, stitching and scratches.

<img src="art/6-detail-levels.svg" alt="The same goblin at 40, 104 and 200 pixels">

### 7. Banned

Glows, sparkle stars, glassmorphism, emoji, 3D renders, blurry drop shadows, and dashed borders standing
in for drawn detail. Left is wrong, right is right.

<img src="art/7-no-dashes.svg" alt="On the left, a flat blue circle with a dashed ring. On the right, a clay chip with solid edge blocks">

## Technical limits

- All art is inline SVG or CSS. The only image files are phone screenshots, icons and social cards.
- Colors come from the tokens in `src/styles/tokens.ts` and `tokens.css`, which a test keeps in sync.
  Every theme in `src/themes` must supply any new token.
- Text keeps 4.5:1 contrast. The tests check the main pairs in every theme.
- All motion uses the duration tokens, so it switches off under reduced motion.
- Characters use the `Shape` list in `src/art/goblinShapes.ts`. It's drawn twice, by `Goblin.tsx` and by
  `shapesSvg` for the share card, so a new shape type has to work in both.
