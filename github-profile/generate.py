"""Generate the GitHub profile artwork using only the Python standard library."""
from pathlib import Path
from html import escape

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
ASSETS.mkdir(exist_ok=True)

# Pixel lettering drawn on a 5 by 7 grid.
FONT = {
    "A": "01110 11011 11011 11111 11011 11011 11011",
    "B": "11110 11011 11011 11110 11011 11011 11110",
    "C": "01111 11000 11000 11000 11000 11000 01111",
    "D": "11110 11011 11011 11011 11011 11011 11110",
    "E": "11111 11000 11000 11110 11000 11000 11111",
    "F": "11111 11000 11000 11110 11000 11000 11000",
    "G": "01111 11000 11000 11011 11011 11011 01111",
    "H": "11011 11011 11011 11111 11011 11011 11011",
    "I": "11111 00100 00100 00100 00100 00100 11111",
    "J": "00111 00011 00011 00011 11011 11011 01110",
    "K": "11011 11010 11100 11100 11010 11011 11011",
    "L": "11000 11000 11000 11000 11000 11000 11111",
    "M": "11011 11111 11111 11011 11011 11011 11011",
    "N": "11011 11111 11111 11111 11011 11011 11011",
    "O": "01110 11011 11011 11011 11011 11011 01110",
    "P": "11110 11011 11011 11110 11000 11000 11000",
    "Q": "01110 11011 11011 11011 11011 11110 00111",
    "R": "11110 11011 11011 11110 11100 11010 11011",
    "S": "01111 11000 11000 01110 00011 00011 11110",
    "T": "11111 00100 00100 00100 00100 00100 00100",
    "U": "11011 11011 11011 11011 11011 11011 01110",
    "V": "11011 11011 11011 11011 11011 01110 00100",
    "W": "11011 11011 11011 11011 11111 11111 01010",
    "X": "11011 11011 01110 00100 01110 11011 11011",
    "Y": "11011 11011 01110 00100 00100 00100 00100",
    "Z": "11111 00011 00110 00100 01100 11000 11111",
    "0": "01110 11011 11011 11011 11011 11011 01110",
    "1": "00100 01100 00100 00100 00100 00100 11111",
    "2": "11110 00011 00011 01110 11000 11000 11111",
    "3": "11110 00011 00011 01110 00011 00011 11110",
    "4": "11011 11011 11011 11111 00011 00011 00011",
    "5": "11111 11000 11000 11110 00011 00011 11110",
    "6": "01111 11000 11000 11110 11011 11011 01110",
    "'": "00100 00100 01000 00000 00000 00000 00000",
    " ": "00000 00000 00000 00000 00000 00000 00000",
}
BLACK = "#101010"
PINK = "#f43bc2"
BLUE = "#4098ff"
GREEN = "#4bb958"
ORANGE = "#ff6035"
SILVER = "#a5a7af"
WHITE = "#ffffff"


def pixels(value, x, y, size, color=BLACK):
    paths = []
    for char in value.upper():
        for row, line in enumerate(FONT.get(char, FONT[" "]).split()):
            for col, bit in enumerate(line):
                if bit == "1":
                    px, py = x + col * size, y + row * size
                    paths.append(f"M{px:g} {py:g}h{size:g}v{size:g}h-{size:g}z")
        x += 6 * size
    return f'<path fill="{color}" d="{"".join(paths)}"/>'


def text(value, x, y, size=16, color=BLACK):
    return (f'<text x="{x}" y="{y}" fill="{color}" font-family="Arial, sans-serif" '
            f'font-size="{size}" font-weight="600">{escape(value)}</text>')


def rect(x, y, w, h, color):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>'


def svg(name, w, h, title, content, defs=""):
    data = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
            f'viewBox="0 0 {w} {h}" role="img"><title>{escape(title)}</title>'
            f'<defs>{defs}<clipPath id="frame"><rect width="{w}" height="{h}"/></clipPath></defs>'
            f'<g clip-path="url(#frame)">{content}</g></svg>\n')
    (ASSETS / name).write_text(data, encoding="utf-8")


checker = ('<pattern id="checks" width="32" height="32" patternUnits="userSpaceOnUse">'
           f'<rect width="32" height="32" fill="{SILVER}"/>'
           f'<path d="M0 0h16v16H0z M16 16h16v16H16z" fill="{PINK}"/></pattern>')
hero = rect(0, 0, 1000, 290, PINK)
hero += rect(0, 0, 10, 290, BLACK)
hero += text("PORTFOLIO / CREATIVE DEVELOPER", 30, 29, 13)
hero += pixels("HASRAT", 30, 49, 9)
hero += pixels("MARWAHA", 30, 120, 9)
hero += rect(30, 207, 430, 31, ORANGE)
hero += text("Building digital experiences with creativity and code.", 38, 228, 15)
hero += text("01 / WHO I AM", 30, 272, 13)
hero += rect(670, 0, 330, 290, SILVER)
hero += f'<path d="M670 57L749 0H825L732 102V290H670Z" fill="{BLUE}"/>'
hero += pixels("01", 755, 49, 18, BLACK)
hero += '<rect x="914" y="236" width="86" height="54" fill="url(#checks)"/>'
svg("header.svg", 1000, 290, "Hasrat Marwaha, creative developer", hero, checker)

tiles = [
    ("01", "WHO", "I AM", PINK, "Creative developer"),
    ("02", "MY", "WORK", SILVER, "Selected projects"),
    ("03", "WHAT", "I DO", BLUE, "Code / Product / Security"),
    ("04", "MY", "JOURNEY", GREEN, "From Python to the web"),
    ("05", "WHAT'S", "NEXT", ORANGE, "Guestbook"),
    ("06", "CONTACT", "", "url(#checks)", "Say hello"),
]
for number, line1, line2, color, caption in tiles:
    art = rect(0, 0, 480, 210, color)
    # Oversized geometric numerals echo the large shapes behind the site titles.
    art += pixels(number[-1], 315, -12, 34, BLACK if number == "02" else SILVER)
    art += rect(18, 15, 34, 23, ORANGE if number == "01" else PINK)
    art += text(number, 23, 32, 15)
    size = 4 if max(len(line1), len(line2)) > 6 else 5
    art += pixels(line1, 20, 55, size)
    if line2:
        art += pixels(line2, 20, 55 + 8 * size, size)
    if number == "06":
        art += rect(18, 165, 160, 33, WHITE)
        art += text(caption, 26, 190, 24)
    else:
        art += rect(18, 175, min(270, 15 + len(caption) * 8), 23, WHITE)
        art += text(caption, 24, 192, 14)
    svg(f"tile-{number}.svg", 480, 210, f"{number} {line1} {line2}", art, checker)
