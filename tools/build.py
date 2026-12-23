from pathlib import Path
p=Path(__file__).resolve().parents[1]
def read(n): return (p/'web'/n).read_text(encoding='utf-8')
page=read('index.html').replace('<link rel="stylesheet" href="style.css"><link rel="apple-touch-icon" href="engine.png">','<style>'+read('style.css')+'</style>')
page=page.replace('<script src="geometry.js"></script><script src="viewer.js"></script>', '<script>'+read('geometry.js')+read('viewer.js')+'</script>')
(p/'offline').mkdir(exist_ok=True)
(p/'offline'/'E46.html').write_text(page,encoding='utf-8')
