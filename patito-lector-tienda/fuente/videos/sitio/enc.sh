ffmpeg -y -loglevel error $(for e in intro inicio libros maquina stand ebooks cita fin; do echo -framerate 30 -i sit/f/$e/%04d.jpg; done) -i sit/m.wav -filter_complex "$(python3 -c "
d=[84,120,114,192,150,102,120,114];o=0;s='';p='[0]'
for i in range(1,8):
    o+=d[i-1]/30-.3;s+=f'{p}[{i}]xfade=transition=smoothleft:duration=0.3:offset={o:.3f}[x{i}];';p=f'[x{i}]'
print(s+p+'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]')")" -map '[v]' -map 8:a -c:v libx264 -preset fast -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -shortest sit/patito-sitio-video.mp4 && echo LISTO
