data = {'Jan': 150, 'Feb': 200, 'Mar': 180, 'Apr': 240}
max_val = max(data.values())
chart_width = 300
y = 20

# Build the SVG bars
svg_elements = []
for label, value in data.items():
    bar_width = int((value / max_val) * chart_width)
    svg_elements.append(f'<text x="10" y="{y + 16}" class="label">{label}</text>')
    svg_elements.append(f'<rect x="60" y="{y}" width="{bar_width}" height="22" rx="4" class="bar" />')
    svg_elements.append(f'<text x="{68 + bar_width}" y="{y + 16}" class="value">{value}</text>')
    y += 38

svg_height = y + 10

# Wrap the SVG inside a styled HTML page
html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Monthly Sales Chart</title>
    <style>
        body {{ font-family: system-ui, sans-serif; padding: 40px; background: #f8fafc; }}
        .card {{ background: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); display: inline-block; }}
        h2 {{ margin-top: 0; color: #1e293b; font-size: 18px; }}
        .bar {{ fill: #3b82f6; transition: fill 0.2s; }}
        .bar:hover {{ fill: #2563eb; }}
        .label {{ fill: #475569; font-size: 14px; font-weight: 600; }}
        .value {{ fill: #1e293b; font-size: 14px; }}
    </style>
</head>
<body>
    <div class="card">
        <h2>Monthly Sales (£)</h2>
        <svg width="{chart_width + 120}" height="{svg_height}">
            {''.join(svg_elements)}
        </svg>
    </div>
</body>
</html>"""

# Write to an HTML file
with open('chart.html', 'w', encoding='utf-8') as f:
    f.write(html_content)
