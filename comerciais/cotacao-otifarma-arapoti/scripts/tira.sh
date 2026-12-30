#!/bin/bash
# tira.sh ini fim passo(quadros) saida : tira de quadros de out/q
l=(); for ((i=$1;i<=$2;i+=$3)); do l+=(-i out/q/$(printf %05d $i).jpg); done; n=$(( ${#l[@]} / 2 )); c=9
f=""; for ((i=0;i<n;i++)); do f+="[$i:v]scale=216:-1[a$i];"; done; for ((i=0;i<n;i++)); do f+="[a$i]"; done
lay=""; for ((i=0;i<n;i++)); do lay+="$((i%c*216))_$((i/c*384))|"; done
ffmpeg -v error -y "${l[@]}" -filter_complex "${f}xstack=inputs=$n:layout=${lay%|}:fill=black" -frames:v 1 -q:v 3 $4
