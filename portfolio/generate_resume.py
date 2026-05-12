from pathlib import Path


ROOT = Path(__file__).resolve().parent
OUT_PDF = ROOT / "resume.pdf"

PAGE_W = 595.28
PAGE_H = 841.89
LEFT = 42
RIGHT = PAGE_W - 42
TOP = PAGE_H - 34
BLACK = "0 0 0"

objects = []
content = []


def esc(text):
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def add_object(body):
    objects.append(body)
    return len(objects)


def text_width(text, size):
    # A conservative estimate for Times-style text. Good enough for wrapping.
    width = 0
    for ch in text:
        if ch in "il.,' ":
            width += 0.24
        elif ch in "mwMW@":
            width += 0.86
        elif ch.isupper():
            width += 0.66
        else:
            width += 0.5
    return width * size


def draw_text(x, y, text, size=11, font="F1"):
    content.append(f"BT /{font} {size} Tf {BLACK} rg {x:.2f} {y:.2f} Td ({esc(text)}) Tj ET")


def draw_center(y, text, size=11, font="F1"):
    x = (PAGE_W - text_width(text, size)) / 2
    draw_text(x, y, text, size, font)


def draw_right(y, text, size=11, font="F1"):
    draw_text(RIGHT - text_width(text, size), y, text, size, font)


def line(y):
    content.append(f"{LEFT:.2f} {y:.2f} m {RIGHT:.2f} {y:.2f} l 1.5 w S")


def wrap(text, size, max_width):
    words = text.split()
    lines = []
    current = ""
    for word in words:
        trial = word if not current else f"{current} {word}"
        if text_width(trial, size) <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def paragraph(y, text, size=10.5, leading=13.4, max_width=None):
    max_width = max_width or (RIGHT - LEFT)
    for row in wrap(text, size, max_width):
        draw_text(LEFT, y, row, size, "F1")
        y -= leading
    return y


def section(y, title):
    y -= 20
    draw_text(LEFT, y, title.upper(), 14.5, "F2")
    y -= 5
    line(y)
    return y - 17


def entry(y, title, subtitle=None, right=None):
    draw_text(LEFT, y, title, 11, "F2")
    if right:
        draw_right(y, right, 10.5, "F1")
    y -= 13
    if subtitle:
        draw_text(LEFT, y, subtitle, 10.4, "F3")
        y -= 16
    return y


y = TOP
draw_center(y, "Shrushti Jadhav", 25, "F2")
y -= 28
draw_center(y, "shrushtipj2610@gmail.com   |   Pune, India   |   github.com/shrushtipj2610-boop", 10.5, "F1")
y -= 18
draw_center(y, "linkedin.com/in/shrushti-jadhav-14082b36b", 10.5, "F1")

y = section(y, "Profile")
y = paragraph(
    y,
    "First-year B.Tech student at Indira College of Engineering with a strong interest in UI/UX design and frontend development. Skilled in creating clean web interfaces, responsive layouts, visual designs, and beginner-friendly interactive experiences. Seeking opportunities to apply design thinking, creativity, and coding skills to real projects.",
)

y = section(y, "Education")
y = entry(y, "B.Tech Engineering", "Indira College of Engineering", "Pursuing")
y = entry(y, "Higher Secondary Certificate", "12th Grade - 84%")
y = entry(y, "Secondary School Certificate", "10th Grade - 86%")
y = entry(y, "CET Score", "89 Percentile")

y = section(y, "Projects")
y = entry(y, "Zomato Clone", "HTML, CSS, JavaScript")
y = paragraph(y + 2, "Restaurant UI clone with category sections, listing cards, search-focused layout, and polished frontend styling.", 10.2, 12.8)
y -= 4
y = entry(y, "MindMitra Figma Designs", "Figma, UI/UX Design")
y = paragraph(y + 2, "Modern landing page and login screen designs focused on wellness branding, clean onboarding, and user-friendly visual flow.", 10.2, 12.8)
y -= 4
y = entry(y, "Farm Shield", "Agriculture Web App, Frontend")
y = paragraph(y + 2, "Agriculture-focused web project for crop protection and farm monitoring with a simple, clear interface for users.", 10.2, 12.8)

y = section(y, "Skills")
skills = [
    ("Web Development:", "HTML, CSS, Responsive Design, JavaScript basics"),
    ("Design Tools:", "Figma, UI Layouts, Landing Pages, Login Screens"),
    ("Programming:", "C Programming, Python"),
    ("Soft Skills:", "Creativity, Communication, Problem Solving, Willingness to Learn"),
]
for label, value in skills:
    draw_text(LEFT, y, label, 10.5, "F2")
    y -= 13
    y = paragraph(y, value, 10.2, 12.8)
    y -= 5

y = section(y, "Certificates")
certs = [
    "C Programming Course for Beginners",
    "7-Days Python Bootcamp",
    "AI for Rural Empowerment hands-on training programme",
    "GCC TBC Typing Exam - Distinction, 30 & 40 WPM",
]
for cert in certs:
    draw_text(LEFT, y, f"- {cert}", 10.4, "F1")
    y -= 14

stream = "\n".join(content).encode("latin-1")

font1 = add_object("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>")
font2 = add_object("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>")
font3 = add_object("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic >>")
stream_obj = add_object(f"<< /Length {len(stream)} >>\nstream\n{stream.decode('latin-1')}\nendstream")
page_obj = add_object(
    f"<< /Type /Page /Parent 0 0 R /MediaBox [0 0 {PAGE_W:.2f} {PAGE_H:.2f}] "
    f"/Resources << /Font << /F1 {font1} 0 R /F2 {font2} 0 R /F3 {font3} 0 R >> >> "
    f"/Contents {stream_obj} 0 R >>"
)
pages_obj = add_object(f"<< /Type /Pages /Kids [{page_obj} 0 R] /Count 1 >>")
catalog_obj = add_object(f"<< /Type /Catalog /Pages {pages_obj} 0 R >>")

objects[page_obj - 1] = objects[page_obj - 1].replace("/Parent 0 0 R", f"/Parent {pages_obj} 0 R")

pdf = bytearray(b"%PDF-1.4\n")
offsets = [0]
for index, body in enumerate(objects, start=1):
    offsets.append(len(pdf))
    pdf.extend(f"{index} 0 obj\n{body}\nendobj\n".encode("latin-1"))

xref = len(pdf)
pdf.extend(f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n".encode("latin-1"))
for offset in offsets[1:]:
    pdf.extend(f"{offset:010d} 00000 n \n".encode("latin-1"))
pdf.extend(
    f"trailer\n<< /Size {len(objects) + 1} /Root {catalog_obj} 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode("latin-1")
)

OUT_PDF.write_bytes(pdf)
print(f"Created {OUT_PDF}")
