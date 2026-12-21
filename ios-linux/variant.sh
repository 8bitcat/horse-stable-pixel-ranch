# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Horse Stable: Pixel Ranch har bara en variant.
#   . ios-linux/variant.sh [hospital]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-ranch}
case "$VARIANT" in
  ranch) APPNAMN=HorseStable; BUNDLE=io.eightbitcat.horsestablepixelranch; APPID=6850370923; NAMN="Horse Stable: Pixel Ranch"; SCHEMA=horsestable ;;
  *) echo "okänd variant «$VARIANT» (ranch)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
