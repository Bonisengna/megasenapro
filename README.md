# Mega-Sena Pro

Site irmão do Lotofácil Pro para resultados, estatísticas, geração de combinações, simulador de probabilidades e comparação histórica da Mega-Sena.

## Site planejado

https://megasena.caza85imoveis.com.br/

## Ferramentas

- Gerador estatístico com histórico recente;
- contador regressivo até o próximo sorteio;
- resultados e premiações recentes;
- simulador de 6 a 20 dezenas;
- comparação histórica de Sena, Quina e Quadra;
- páginas de probabilidades, estatísticas e metodologia;
- Termos, Privacidade, Contato e Jogo Responsável;
- estrutura preparada para publicidade e `ads.txt`.

## Projeto irmão

Lotofácil Pro: https://lotofacil.caza85imoveis.com.br/

## Deploy no Easypanel

Use esta pasta como **Build Path** do novo serviço:

```text
/mega-sena-pro
```

Porta interna: `80`.

## Deploy no Moto G30 (Termux + Debian/PRoot)

No Termux do celular, fora do Debian:

```bash
bash deploy/moto-g30/instalar.sh
```

O script publica o Lotofácil Pro em `127.0.0.1:8081` e o Mega-Sena Pro em `127.0.0.1:8082`, e cria a inicialização automática. Rodar de novo atualiza os dois sites. O acesso externo é feito por rotas do Cloudflare Tunnel para essas portas.

## Aviso

Projeto independente, sem vínculo oficial com a Caixa Econômica Federal ou Loterias CAIXA. Resultados passados não garantem resultados futuros.
