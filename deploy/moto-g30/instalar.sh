#!/usr/bin/env bash
# Publica o Lotofácil Pro e o Mega-Sena Pro no Moto G30 (Termux + Debian/PRoot).
# Rode NO TERMUX, fora do Debian. Rodar de novo atualiza os sites.
# Não mexe no n8n, no cloudflared nem nos outros serviços.
set -euo pipefail

DISTRO="${DISTRO:-debian}"
LOTO_DOMINIO="${LOTO_DOMINIO:-lotofacil.devpampa.com.br}"
MEGA_DOMINIO="${MEGA_DOMINIO:-megasena.devpampa.com.br}"
LOTO_PORTA="${LOTO_PORTA:-8081}"
MEGA_PORTA="${MEGA_PORTA:-8082}"
BOOT="$HOME/.termux/boot/40-start-loterias"

command -v proot-distro >/dev/null || {
  echo "ERRO: proot-distro não encontrado. Rode no Termux, fora do Debian." >&2; exit 1; }
command -v curl >/dev/null || pkg install -y curl

no_debian() { proot-distro login "$DISTRO" -- "$@"; }
responde() { curl -fsS --max-time 10 "http://127.0.0.1:$1/" 2>/dev/null | grep "$2" >/dev/null; }
ocupada() { curl -s -o /dev/null --max-time 5 "http://127.0.0.1:$1/"; }

for par in "$LOTO_PORTA:Lotof" "$MEGA_PORTA:Mega-Sena Pro"; do
  if ocupada "${par%%:*}" && ! responde "${par%%:*}" "${par#*:}"; then
    echo "ERRO: a porta ${par%%:*} já é usada por outro serviço. Escolha outra com LOTO_PORTA/MEGA_PORTA." >&2
    exit 1
  fi
done

echo "==> Preparando os sites no Debian"
no_debian sh -c 'cat > /root/loterias-preparar.sh' <<'DEBIAN'
#!/bin/bash
set -euo pipefail
LOTO_DOMINIO=$1 MEGA_DOMINIO=$2 LOTO_PORTA=$3 MEGA_PORTA=$4
BASE=/srv/loterias

if ! command -v nginx >/dev/null || ! command -v git >/dev/null; then
  apt-get update
  DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends nginx git ca-certificates
fi
mkdir -p "$BASE/repos" "$BASE/www" "$BASE/conf"

preparar() { # nome repositório porta
  local nome=$1 repo="$BASE/repos/$1" novo="$BASE/www/$1.novo" conf="$BASE/conf/$1.conf"
  if [ -d "$repo/.git" ]; then
    git -C "$repo" fetch -q --depth 1 origin main
    git -C "$repo" reset -q --hard FETCH_HEAD
  else
    git clone -q --depth 1 -b main "https://github.com/Bonisengna/$2" "$repo"
  fi
  # Só os arquivos do site: sem .git, Dockerfile, README ou este instalador.
  rm -rf "$novo"; mkdir -p "$novo"
  git -C "$repo" archive HEAD | tar -x -C "$novo"
  rm -rf "$novo"/{deploy,Dockerfile,nginx.conf,.dockerignore} "$novo"/README*.md
  # Links, canonical e sitemap passam a usar os domínios novos.
  find "$novo" -type f \( -name '*.html' -o -name '*.js' -o -name '*.xml' -o -name '*.txt' \) -exec sed -i -E \
    -e "s/lotofacil(pro)?\.caza85imoveis\.com\.br/$LOTO_DOMINIO/g" \
    -e "s/megasena(pro)?\.caza85imoveis\.com\.br/$MEGA_DOMINIO/g" {} +
  # Reaproveita o nginx.conf do repositório. O upstream em variável evita que
  # o nginx deixe de subir quando a rede ainda não está pronta no boot.
  sed -E \
    -e "s/listen 80;/listen 127.0.0.1:$3;/" \
    -e '/listen \[::\]:80;/d' \
    -e "s#/usr/share/nginx/html#$BASE/www/$nome#" \
    -e 's#proxy_pass https://([^/;]+)#set $api_host \1; proxy_pass https://$api_host#' \
    "$repo/nginx.conf" > "$conf"
  rm -rf "$BASE/www/$nome"; mv "$novo" "$BASE/www/$nome"
}
preparar lotofacil lotofacilplus "$LOTO_PORTA"
preparar megasena megasenapro "$MEGA_PORTA"

cat > "$BASE/nginx.conf" <<NGINX
user www-data;
worker_processes 1;
pid $BASE/nginx.pid;
error_log /var/log/loterias-error.log warn;
events { worker_connections 256; }
http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    access_log off;
    sendfile on;
    server_tokens off;
    # Atrás do túnel: não devolver redirecionamentos com http:// e porta interna.
    absolute_redirect off;
    resolver 1.1.1.1 8.8.8.8 ipv6=off valid=300s;
    include $BASE/conf/*.conf;
}
NGINX
cat > /usr/local/bin/loterias-homelab <<NGINX
#!/bin/sh
exec /usr/sbin/nginx -c $BASE/nginx.conf -g "daemon off;"
NGINX
chmod 755 /usr/local/bin/loterias-homelab
/usr/sbin/nginx -t -c "$BASE/nginx.conf"
DEBIAN
no_debian bash /root/loterias-preparar.sh "$LOTO_DOMINIO" "$MEGA_DOMINIO" "$LOTO_PORTA" "$MEGA_PORTA" </dev/null

echo "==> Criando a inicialização automática"
mkdir -p "$(dirname "$BOOT")"
cat > "$BOOT" <<EOS
#!/data/data/com.termux/files/usr/bin/sh
exec >> "\$HOME/.termux/boot/loterias.log" 2>&1
date
[ "\${1:-}" = agora ] || sleep 75
if curl -fsS -o /dev/null --max-time 5 http://127.0.0.1:$LOTO_PORTA/; then
  echo "loterias já está no ar"; exit 0
fi
proot-distro login $DISTRO --detach --hostname moto-g30 -- /usr/local/bin/loterias-homelab
EOS
chmod 700 "$BOOT"

echo "==> Iniciando"
if ocupada "$LOTO_PORTA"; then
  no_debian /usr/sbin/nginx -c /srv/loterias/nginx.conf -s reload </dev/null
else
  sh "$BOOT" agora </dev/null
fi

for _ in $(seq 1 20); do
  if responde "$LOTO_PORTA" "$LOTO_DOMINIO" && responde "$MEGA_PORTA" "$MEGA_DOMINIO"; then
    echo
    echo "OK: os dois sites estão rodando no Moto G30."
    echo "  Lotofácil  http://127.0.0.1:$LOTO_PORTA  ->  https://$LOTO_DOMINIO"
    echo "  Mega-Sena  http://127.0.0.1:$MEGA_PORTA  ->  https://$MEGA_DOMINIO"
    echo "Os endereços https só abrem depois de criadas as rotas no Cloudflare Tunnel."
    exit 0
  fi
  sleep 2
done
echo "ERRO: os sites não responderam. Veja $HOME/.termux/boot/loterias.log e, no Debian, /var/log/loterias-error.log" >&2
exit 1
