# Gera flutua-mickey.webm e flutua-deadpool.webm (precisa de ffmpeg e Pillow).
# Uso: python3 ferramentas/flutua.py <fonte Saira 800 .ttf>, na raiz do repositório
# quadros do cronômetro flutuante: 0..600 = segundos que faltam, 601 = mais de 10 min, 602 e 603 = VOLTA! piscando
import subprocess,sys
from PIL import Image,ImageDraw,ImageFont
W,H=480,270
TEMAS={'mickey':('#2a1c5e','#f1edff','#ffcf5c','#3b1fc4','#a996ff'),'deadpool':('#5a0c11','#fff4f1','#ffd23f','#a50f17','#ff857b')}
def F(t):return ImageFont.truetype(sys.argv[1],t)
def quadro(i,c):
    fundo,tinta,ouro,alarme,acc=c
    if i>=602:
        p=i==603;im=Image.new('RGB',(W,H),ouro if p else alarme);d=ImageDraw.Draw(im)
        d.text((W/2,H/2),'VOLTA!',font=F(122),fill='#140405' if p else '#ffffff',anchor='mm');return im
    im=Image.new('RGB',(W,H),fundo);d=ImageDraw.Draw(im);cor=ouro if i<=10 else tinta
    if i==601:d.text((W/2,H/2),'+10 min',font=F(112),fill=cor,anchor='mm')
    else:
        t='%02d:%02d'%divmod(i,60);f=F(160);l=94;x=W/2-(4*l+46)/2
        for ch in t: # largura fixa: os números não dançam
            w=46 if ch==':' else l;d.text((x+w/2,H/2),ch,font=f,fill=cor,anchor='mm');x+=w
    d.rectangle((0,H-12,W,H),fill=ouro if i<=10 else acc);return im
for nome,c in TEMAS.items():
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','200','-i','-','-an','-c:v','libvpx','-pix_fmt','yuv420p','-g','10','-keyint_min','10','-auto-alt-ref','0','-lag-in-frames','0','-crf','30','-b:v','6M','-qmax','46','-cues_to_front','1',f'flutua-{nome}.webm'],stdin=subprocess.PIPE)
    # sobra no fim, para o último quadro não contar como vídeo terminado
    for i in range(620):p.stdin.write(quadro(min(i,603),c).tobytes())
    p.stdin.close();assert p.wait()==0
