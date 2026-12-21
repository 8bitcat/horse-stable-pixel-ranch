# Skriver fältet "fas" (och "fasText") i konceptfilen så att Carl ser läget i tornet.
import json, sys
P = 'D:/GamesProjects/studio/fabrik/koncept/k-202612211936-3.json'
d = json.load(open(P, encoding='utf-8'))
d['fas'] = sys.argv[1]
if len(sys.argv) > 2:
    d['fasText'] = sys.argv[2]
json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('fas =', d['fas'], '|', d.get('fasText', ''))
