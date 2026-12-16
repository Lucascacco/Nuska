#!/bin/sh
# Eseguire dalla radice. Il file di destinazione deve essere assente.
ffmpeg -v error -n -f lavfi -i "nullsrc=s=320x240:r=12:d=2,geq=lum='40+100*X/W+80*lt(hypot(X-160-85*cos(N*PI/12),Y-120-65*sin(N*PI/12)),44)+20*mod(floor(Y/16),2)':cb='90+60*Y/H':cr='170-70*X/W'" -f lavfi -i "sine=frequency=330:sample_rate=48000:duration=2" -af "afade=in:d=0.1,afade=out:st=1.8:d=0.2,volume=0.25" -map_metadata -1 -c:v libvpx -pix_fmt yuv420p -c:a libopus examples/video-demo.webm
