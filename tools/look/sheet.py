# sheet.py <out.jpg> <columns> <width of one> <pictures...>: contact sheet with the numbers
import sys
from PIL import Image,ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);f=sys.argv[4:]
h=w*9//16;o=Image.new('RGB',(w*cols,h*((len(f)+cols-1)//cols)))
for i,p in enumerate(f):
    im=Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS);ImageDraw.Draw(im).text((8,8),p.split('/')[-1].split('.')[0],fill=(255,0,0));o.paste(im,(i%cols*w,i//cols*h))
o.save(out)
