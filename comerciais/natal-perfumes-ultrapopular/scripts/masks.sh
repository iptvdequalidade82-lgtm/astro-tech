for f in assets/cliente/bruto/{01,02,03,04,05,06,08,10,11,12,13,15,16,18,19,20,21,22,23,24,25,26,27}.jpg; do
  b=$(basename $f .jpg); [ -f out/mask/$b.png ] || /tmp/claude-0/rb/bin/rembg i -m isnet-general-use -om "$f" out/mask/$b.png 2>/dev/null
done
