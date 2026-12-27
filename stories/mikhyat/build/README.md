# إعادة بناء الجزء الأول (أو البدء بالثاني منه)
1. `bash .claude/skills/cartoon-audio-short/kit/tools/setup.sh <project>`
2. انسخ `story.js main.js iraqi.js` إلى `<project>/web/`، والباقي إلى `<project>/` (و`phrases.json` إلى `work/`).
3. `cat web/toonbase.js web/roman.js web/iraqi.js > web/toon.js`
4. خط الترجمة Lalezar (OFL) من github.com/google/fonts `ofl/lalezar/Lalezar-Regular.ttf` باسم `Lalezar.ttf`.
5. `python3 audio.py && python3 mix.py voice.mp3 music.wav sfx.wav`
6. `node render.mjs frames "0-1354" && bash finish.sh "Mikhyat Part 1"`
