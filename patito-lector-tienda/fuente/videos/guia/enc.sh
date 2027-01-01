ffmpeg -y -loglevel error $(for e in intro duda guia maquina cajas fin; do echo -framerate 30 -i v4/f/$e/%04d.jpg; done) -filter_complex "$(python3 -c "
d=[99,144,258,222,144,132];o=0;s='';p='[0]'
for i in range(1,6):
    o+=d[i-1]/30-.3;s+=f'{p}[{i}]xfade=transition=smoothleft:duration=0.3:offset={o:.3f}[x{i}];';p=f'[x{i}]'
print(s+p+'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]')")" -map '[v]' -c:v libx264 -preset fast -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart v4/mudo.mp4
