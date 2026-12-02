with open('templates/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

idx = html.find('id="floating-chat-thread"')
if idx != -1:
    print(html[idx-150:idx+900])
