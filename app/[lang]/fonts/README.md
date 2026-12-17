# Display faces of the RELIEF hero

Both files are static instances (no variation axes left) of the Google Fonts
variable sources, made with fontTools. Both fonts are under the SIL Open Font License
1.1, which allows modified versions; neither declares a Reserved Font Name.
The licences sit next to the files, and the copyright notices stay in each
font's name table.

Why static instances (D-023): a canvas draws a variable font at its default
instance. It ignores optical sizing and the weight axis, so the relief drew
Fraunces at `opsz` 9 and `wght` 900 while the DOM used `opsz` 144 and 500.
A file with no axes makes the DOM and the canvas draw the same glyphs in
every browser. Another weight or size means another static file.

| File | Source | Axes |
| --- | --- | --- |
| `fraunces-relief.woff2` | `ofl/fraunces/Fraunces[SOFT,WONK,opsz,wght].ttf` | opsz 144, SOFT 0, WONK 0, wght 500 |
| `newsreader-relief.woff2` | `ofl/newsreader/Newsreader[opsz,wght].ttf` | opsz 72, wght 500 |

Subset: latin, Latin Extended-A and B, Latin Extended Additional (which holds
the Vietnamese letters), combining accents and general punctuation.

```sh
fonttools varLib.instancer Fraunces[SOFT,WONK,opsz,wght].ttf opsz=144 SOFT=0 WONK=0 wght=500 -o fraunces-i.ttf
fonttools varLib.instancer Newsreader[opsz,wght].ttf opsz=72 wght=500 -o newsreader-i.ttf
U="U+0000-00FF,U+0100-024F,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-0304,U+0308-0309,U+0323,U+0329,U+1E00-1EFF,U+2000-206F,U+20AB,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
pyftsubset fraunces-i.ttf --unicodes="$U" --layout-features='*' --flavor=woff2 --output-file=fraunces-relief.woff2
pyftsubset newsreader-i.ttf --unicodes="$U" --layout-features='*' --flavor=woff2 --output-file=newsreader-relief.woff2
```
