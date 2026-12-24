"""Usage: make-marks.py src/fonts <folder of original fonts>. Needs fonttools and brotli.
Build the small lettering fonts and the name marks (src/lib/store/marks.ts)."""
import re,json,sys,os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
OUT=sys.argv[1]
# one letter per font: l light sans, b bold sans, c roman capitals, g book serif, n narrow high contrast, o condensed, s handwriting, h the Hawas capitals
M={}
def m(slugs,*lines):
    for s in slugs.split(): M[s]=[list(x) for x in lines]
for k,t in dict(ice='ICE',black='BLACK',kobra='KOBRA',tropical='TROPICAL',chrome='CHROME',elixir='ELIXIR',malibu='MALIBU').items(): m('hawas-'+k,('h','HAWAS',1),('c',t,.5))
m('hawas-for-him',('h','HAWAS',1),('l','For Him',.5))
m('rasasi-daarej',('l','DAAREJ',1),('l','POUR HOMME',.42))
m('afnan-9pm',('n','9 pm',1.3))
for k,f,t in (('rebel','b','REBEL'),('elixir','c','ELIXIR'),('night-out','g','Night Out'),('pour-femme','s','pour femme')): m('afnan-9pm-'+k,('n','9 pm',1.2),(f,t,.6))
m('afnan-9am-dive',('n','9 am',1.2),('s','Dive',.8))
m('afnan-turathi-blue',('g','Turathi',1),('c','BLUE',.5)); m('afnan-turathi-brown',('g','Turathi',1),('c','BROWN',.5)); m('afnan-turathi-electric',('g','Turathi',1),('s','electric',.85))
m('afnan-supremacy-collectors',('c','SUPREMACY',1),('b','COLLECTOR’S EDITION',.5)); m('afnan-supremacy-in-heaven',('c','SUPREMACY',1),('s','in Heaven',.8)); m('afnan-supremacy-tapis-rouge',('c','SUPREMACY',1),('l','TAPIS ROUGE',.6))
m('afnan-lynked-freedom',('o','LYNKED',1),('l','FREEDOM',.6)); m('afnan-rare-reef',('s','Rare',1.35),('l','REEF',.6)); m('afnan-stardust',('g','STARDUST',1))
m('afnan-9-collection',('n','9',1.3),('c','COLLECTION',.5)); m('afnan-summer-collection',('b','SUMMER',1),('b','COLLECTION',.6))
m('xerjoff-naxos',('c','NAXOS',1)); m('xerjoff-erba-pura',('b','ERBA',1),('b','PURA',1)); m('sospiro-vibrato',('g','VIBRATO',1)); m('kosmala-no4-apres-lamour',('g','No. 4',.8),('g','Après l’Amour',1))
m('fa-liquid-brun',('l','LIQUID',1),('l','BRUN',1)); m('fa-vulcan-feu',('c','Vulcan',1.1),('c','FEU',.5)); m('fa-ravine-ginger',('o','RAVINE',1),('o','GINGER',.75))
m('lattafa-yara',('g','YARA',1)); m('lattafa-khamrah',('b','KHAMRAH',1)); m('lattafa-khamrah-qahwa',('b','KHAMRAH',1),('b','QAHWA',.8)); m('lattafa-jasoor',('b','JASOOR',1))
m('lattafa-asad-bourbon',('g','ASAD',1),('g','BOURBON',.7)); m('lattafa-asad-elixir',('g','ASAD',1),('g','ELIXIR',.7)); m('lattafa-qaed-al-fursan',('b','QAED',1),('b','AL FURSAN',.7)); m('lattafa-fakhar-black',('s','Fakhar',1.2),('c','BLACK',.5))
m('lattafa-his-confession',('c','His',.8),('c','Confession',1)); m('lattafa-musamam-black-intense',('c','MUSAMAM',1),('l','BLACK INTENSE',.55)); m('lattafa-art-of-universe',('s','Art of',1),('s','Universe',1.1)); m('lattafa-dynasty',('l','DYNASTY',1)); m('lattafa-maahir',('c','MAAHIR',1))
m('glacier-bella',('n','GLACIER',1.1),('g','“BELLA”',.6)); m('arabiyat-marwa',('g','MARWA',1))
m('armaf-cdn-intense-man',('l','club de nuit',1),('l','intense man',.65)); m('armaf-cdn-urban-elixir',('l','club de nuit',.9),('n','URBAN',1),('n','ELIXIR',.7))
m('armaf-odyssey-homme',('b','ODYSSEY',.7),('l','HOMME',1)); m('armaf-odyssey-mega',('l','ODYSSEY',.7),('b','MEGA',1.1))
m('rue-broca-hooked-intensely',('l','HOOKED',1.1),('l','INTENSELY',.65)); m('khadlaj-island-dreams',('c','ISLAND',1.1),('g','DREAMS',.65)); m('riffs-freeze',('s','Freeze',1.4)); m('rave-now',('l','NOW',1.2))
m('hersh-lahab',('g','HERSH',1),('l','LAHAB',.7)); m('hersh-55',('g','HERSH',.8),('b','55°',1.2)); m('hersh-2',('g','HERSH',.8),('n','2',1.3)); m('hersh-mehwar',('g','HERSH',1),('c','MEHWAR',.65))
m('street-origins-seoul-fever',('b','seoul',1),('b','fever',1)); m('golden-tiger',('g','TIGER',1)); m('golden-blue-talisman',('g','BLUE',1),('g','TALISMAN',1)); m('golden-god-of-fire',('g','GOD OF',1),('g','FIRE',1)); m('golden-hibiscus',('g','HIBISCUS',1))
m('creed-green-irish-tweed',('l','GREEN',1),('l','IRISH TWEED',1)); m('nishane-hacivat',('g','HACIVAT',1)); m('goldfield-ingenious-ginger',('o','INGENIOUS',1),('o','GINGER',1))
m('bleu-de-chanel',('b','BLEU',1),('b','DE',.5),('b','CHANEL',1)); m('ysl-libre',('l','LIBRE',1.1),('l','INTENSE',.55)); m('ysl-y-edp',('n','Y',1.5),('l','EAU DE PARFUM',.5)); m('ysl-myslf',('l','MYSLF',1.1)); m('ysl-myslf-le-parfum',('l','MYSLF',1.1),('l','LE PARFUM',.55)); m('ysl-m7',('l','M7',1.5),('l','OUD ABSOLU',.6))
m('jpg-le-male-elixir',('b','LE MALE',1),('l','ELIXIR',.7)); m('jpg-le-beau-paradise-garden',('b','LE BEAU',1),('s','Paradise Garden',.85)); m('jpg-scandal-pour-homme',('o','SCANDAL',1.2),('l','POUR HOMME',.55))
for k in ('intensely','absolutely','parfum'): m('armani-stronger-with-you-'+k,('l','STRONGER WITH',.6),('l','YOU',1.5),('l',k.upper(),.55))
m('versace-dylan-blue',('l','DYLAN',1),('l','BLUE',1)); m('versace-eros-edp',('c','EROS',1.1),('l','EAU DE PARFUM',.5)); m('dg-light-blue-pour-homme',('s','light blue',1.2),('l','POUR HOMME',.5)); m('dg-light-blue-set',('s','light blue',1.2),('l','GIFT SET',.5)); m('dg-the-one-men',('l','THE ONE',1),('l','FOR MEN',.55))
for k,t in (('reserve-privee','RÉSERVE PRIVÉE'),('boisee','BOISÉE'),('intense','INTENSE')): m('givenchy-gentleman-'+k,('b','GENTLEMAN',1),('l',t,.7))
m('azzaro-most-wanted',('o','THE MOST',.8),('o','WANTED',1.1)); m('prada-paradoxe',('b','PARADOXE',1)); m('valentino-born-in-roma-donna',('n','DONNA',1),('n','BORN IN ROMA',.75)); m('montblanc-explorer',('l','EXPLORER',1))
m('boss-bottled-night',('n','BOSS',1.1),('b','BOTTLED NIGHT',.55)); m('hugo-man',('b','HUGO',1.2),('l','MAN',.7)); m('ck-one',('l','ck',1.7),('l','one',.7)); m('ck-defy',('l','CK',.8),('b','DEFY',1.2)); m('ck-in2u-him',('l','ck IN2U',1.2),('l','him',.7))
m('davidoff-cool-water',('s','Cool Water',1.2)); m('jaguar-classic-black',('b','CLASSIC',1),('b','BLACK',1)); m('rayhaan-vantage',('g','RAYHAAN',1),('c','VANTAGE',.65))
D=sys.argv[2]+'/'  # folder with the original Google Fonts files
SRC={'l':('Jost',{'wght':300},1),'b':('Jost',{'wght':600},1),'c':('Cinzel',{'wght':500},1),'g':('CormorantGaramond',{'wght':600},1),'n':('BodoniModa',{'opsz':28,'wght':700},.62),'o':('Oswald',{'wght':400},1),'s':('MarckScript-Regular',None,1),'h':('Cinzel',{'wght':500},1)}
TR={'l':.09,'b':.07,'c':.05,'g':.05,'n':.02,'o':.05,'s':0,'h':.04}
use={k:set() for k in SRC}
for ls in M.values():
    for f,t,_ in ls: use[f]|=set(t)
fonts={}
for k,(n,ax,sx) in SRC.items():
    f=TTFont(D+n+'.ttf')
    if ax: f=inst(f,ax)
    o=subset.Options(); o.layout_features=['kern'] if k!='s' else ['kern','liga','calt']; o.hinting=False; o.name_IDs=[1,2,13,14]
    s=subset.Subsetter(o); s.populate(text=''.join(use[k])); s.subset(f)
    gs=f.getGlyphSet(); gl=f['glyf']; up=f['head'].unitsPerEm
    if k=='h':
        e=inst(TTFont(D+'EBG.ttf'),{'wght':500}); es=e.getGlyphSet(); om=e.getBestCmap()[ord('ω')]; bp=BoundsPen(es); es[om].draw(bp); x0,y0,x1,y1=bp.bounds
        bp=BoundsPen(gs); gs['A'].draw(bp); cap=bp.bounds[3]; q=cap/(y1-y0); qx=q*.86
        pen=TTGlyphPen(None); es[om].draw(TransformPen(pen,(qx,0,0,q,-x0*qx+30,-y0*q))); w=f.getBestCmap()[ord('W')]; gl[w]=pen.glyph(); f['hmtx'][w]=(int((x1-x0)*qx+60),30)
        if 'GPOS' in f: del f['GPOS']
    if sx!=1:
        for g in list(f.getGlyphOrder()):
            pen=TTGlyphPen(None); gs[g].draw(TransformPen(pen,(sx,0,0,1,0,0)))
            a,_=f['hmtx'][g]; new=pen.glyph(); gl[g]=new; new.recalcBounds(gl); f['hmtx'][g]=(int(a*sx),getattr(new,'xMin',0))
        if 'GPOS' in f: del f['GPOS']
    f.flavor='woff2'; p=f'{OUT}/mark-{k}.woff2'; f.save(p); fonts[k]=TTFont(p); print(k,n,len(use[k]),os.path.getsize(p))
def width(k,t):
    f=fonts[k]; c=f.getBestCmap(); u=f['head'].unitsPerEm
    return sum(f['hmtx'][c[ord(x)]][0]/u+TR[k] for x in t)-TR[k]
import unicodedata
def lh(f,t):
    if f in 'lb' and 'J' in t: return 1.1
    return 1.18 if set(t)&set('pgyjq') or (f=='s') else .95
rows={s:{'w':round(max(width(f,t)*z for f,t,z in ls)+.04,2),'h':round(sum(lh(f,t)*z for f,t,z in ls)+.05*(len(ls)-1),2),'l':[[f,t,z,lh(f,t)] for f,t,z in ls]} for s,ls in M.items()}

B=open(OUT+'/../lib/store/brands.ts').read()
sl=re.findall(r"^  \['([a-z0-9-]+)', '[a-z0-9-]+', ",B,re.M); print(len(rows),'missing',[s for s in sl if s not in rows],'extra',[s for s in rows if s not in sl])

q=lambda t:"'"+t+"'"
out='''/**
 * Each perfume's original name, set the way its label sets it: [width in em, height in em, lines], a line being [letters, text, size, line height].
 * The letters are open fonts close to the label (Google Fonts, SIL Open Font License), cut down to the characters used here:
 * l light sans, b bold sans, c Roman capitals, g book serif, n narrow, o condensed, s handwriting, h the Hawas capitals.
 * A new perfume needs its characters in src/fonts, or it shows in the page's own letters.
 */
export type NameMark = [width: number, height: number, lines: [letters: string, text: string, size: number, lead: number][]];
export const NAME_MARKS: Record<string, NameMark> = {
'''
for k,v in rows.items(): out+=f"  {q(k)}: [{v['w']}, {v['h']}, ["+', '.join(f"[{q(f)}, {q(t)}, {z}, {l}]" for f,t,z,l in v['l'])+"]],\n"
open(OUT+'/../lib/store/marks.ts','w').write(out+'};\n')
