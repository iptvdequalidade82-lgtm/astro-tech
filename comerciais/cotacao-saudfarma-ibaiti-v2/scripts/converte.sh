cd /home/user/astro-tech/comerciais/cotacao-saudfarma-ibaiti-v2; mkdir -p public/r
for f in out/r/[0-9][0-9][0-9][0-9].png; do b=$(basename $f .png); [ -e public/r/$b.jpg ] || echo $b; done | xargs -P2 -I{} ffmpeg -v error -y -i out/r/{}.png -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0" -q:v 1 -pix_fmt yuvj444p public/r/{}.jpg
ls public/r | wc -l
