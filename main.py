data = {'Jan': 150, 'Feb': 200, 'Mar': 180, 'Apr': 240}
max_val = max(data.values())
max_width = 40

for label, value in data.items():
    bar_length = int((value / max_val) * max_width)
    bar = '█' * bar_length
    print(f"{label:<5} | {bar} {value}")

data = {'Jan': 150, 'Feb': 200, 'Mar': 180, 'Apr': 240}

svg_lines = ['<svg width="400" height="200" xmlns="http://w3.org">']
y = 20

for label, value in data.items():
    svg_lines.append(f'<text x="10" y="{y + 15}" font-family="sans-serif">{label}</text>')
    svg_lines.append(f'<rect x="60" y="{y}" width="{value}" height="20" fill="steelblue" />')
    svg_lines.append(f'<text x="{65 + value}" y="{y + 15}" font-family="sans-serif">{value}</text>')
    y += 35

svg_lines.append('</svg>')

with open('chart.svg', 'w') as file:
    file.write('\n'.join(svg_lines))
