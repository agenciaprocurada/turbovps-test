# teste-turbo-deploy

<!-- TURBODEPLOY:BEGIN (gerado por `turbodeploy agents` — não edite à mão) -->
## Publicação no TurboDeploy

TurboDeploy é a plataforma que empacota, constrói e hospeda este projeto — você
envia o código pela CLI, ela gera a imagem Docker, sobe o container e publica em
uma URL. Este repositório já está vinculado a um projeto lá.

| Campo | Valor |
| --- | --- |
| Projeto | teste-turbo-deploy |
| Slug | ainda não vinculado |
| ID do projeto | ainda não vinculado |
| Organização | ainda não vinculado |
| URL pública | disponível após o primeiro deploy |
| API | http://localhost:4000 |
| CLI | `turbodeploy` (alias: `td`) |

O vínculo vive em `turbodeploy.json` na raiz do repositório, no formato
`{ "projectId": "...", "slug": "..." }`. Rode todos os comandos a partir do
diretório que contém esse arquivo.

Todo projeto pertence a uma **organização** — é ela que dá acesso, não a conta
que criou o projeto. Quem participa da organização enxerga e publica este
projeto. A organização já está definida e **não muda**: nada do que você rodar
aqui precisa informá-la. `turbodeploy orgs` lista as organizações da pessoa
(só leitura); criar organização, convidar membro ou trocar papel é no painel.

### Regras de segurança (leia antes de rodar qualquer comando)

1. **Publicar afeta ambiente real.** Só rode `turbodeploy deploy` quando a pessoa
   pedir explicitamente ("publica", "sobe isso", "faz o deploy"). Nunca publique
   por iniciativa própria depois de editar código, corrigir um bug ou terminar
   uma tarefa. Terminou de mexer no código? Diga que está pronto para publicar e
   pare.
2. **Nunca escreva o token no repositório.** O token (`td_…`) vive em
   `~/.config/turbodeploy/config.json` (permissão 600) ou na variável de ambiente
   `TURBODEPLOY_TOKEN`. Não copie o token para arquivos, não coloque em
   `.env`, não cole em commits, PRs, logs ou mensagens.
3. **Segredos da aplicação são cadastrados no painel web**, em Projeto →
   Variáveis — não em arquivos do repositório. A CLI não tem comando para
   variáveis de ambiente. Mudança em variável só passa a valer no **próximo
   deploy**: quem alterou uma variável precisa publicar de novo para ela subir.
4. **O bundle enviado exclui `.env`, `.env.*` e `node_modules`** (além de `.git`,
   `.next`, `dist`, `build`, `.turbodeploy-workdir` e `turbodeploy.json`). Isso é
   proposital. Não tente contornar renomeando arquivos, movendo segredos para
   outro caminho ou embutindo valores no código.
5. **Rollback é destrutivo: troca a versão que está no ar.** Confirme com a
   pessoa antes. Exclusão de projeto não existe na CLI — só no painel; nunca
   procure um comando para isso.
6. **Não invente flags.** Use apenas o que está documentado aqui. Na dúvida,
   `turbodeploy <comando> --help`. Se um comando não aparece nesta lista, ele não
   existe.
7. **Não rode `turbodeploy login` sozinho.** Ele abre prompt interativo de e-mail
   e senha e vai travar em ambiente automatizado. Se faltar autenticação, peça
   para a pessoa rodar `turbodeploy login`, ou use `TURBODEPLOY_TOKEN` no
   ambiente.

### Publicar

Um comando, a partir da raiz do repositório:

```bash
turbodeploy deploy
```

O que acontece, em ordem:

1. A CLI empacota o diretório atual em um `tar.gz` (respeitando as exclusões) e
   mostra o tamanho do bundle.
2. Envia o bundle para `http://localhost:4000` e cria o deployment.
3. Acompanha o build ao vivo, imprimindo os logs com o passo entre colchetes:
   `[clone]`, `[detect]`, `[dockerfile]`, `[build]`, `[push]`, `[deploy]`,
   `[health]`, `[proxy]`, `[finalize]`.
4. O status caminha por `Na fila` → `Clonando` → `Buildando` → `Publicando` →
   `Rodando`.

Saída de um deploy bem-sucedido termina assim:

```
────────────────────────────────────────────────────
✓ Deploy concluído em 1m 12s
  disponível após o primeiro deploy
```

**Duração:** normalmente de 40 segundos a 4 minutos, dependendo do tamanho do
build. A CLI acompanha por até 30 minutos; se estourar, o deploy continua
rodando no servidor e ela diz como reatar. Não interrompa o comando achando que
travou — durante o `[build]` é normal ficar mais de um minuto sem log novo.

**Confirme que subiu.** Não confie só na mensagem: verifique a URL.

```bash
turbodeploy status            # mostra a URL atual e qual deployment está no ar
curl -sS -o /dev/null -w '%{http_code}\n' disponível após o primeiro deploy
```

Se a URL do projeto ainda estiver vazia (projeto novo, sem deploy bem-sucedido),
pegue a URL real em `turbodeploy status` antes do `curl`.

### Acompanhar e diagnosticar

```bash
turbodeploy status                 # projeto, URL e os 5 últimos deploys (● = no ar)
turbodeploy logs                   # logs do deployment mais recente
turbodeploy logs -f                # acompanha ao vivo até terminar
turbodeploy logs -d <deploymentId> # logs de um deployment específico
turbodeploy logs -f -d <deploymentId>
```

Atenção ao id: `status` e `deploy` mostram só os **8 primeiros caracteres** do
deployment, e esse prefixo não serve em `-d`. O id completo aparece quando um
deploy falha, na linha `Veja os logs completos com: turbodeploy logs -d <id>` —
copie dali. Sem o id completo, use `turbodeploy logs` (sem `-d`), que já resolve
o deployment mais recente sozinho.

Importante: **esses são os logs do pipeline de deploy**, não os logs de runtime
da aplicação. A CLI não tem comando para ver o que a aplicação imprime depois de
no ar. A única janela para o runtime é a falha de health check, que despeja as
últimas 50 linhas do container no log do deployment.

#### Quando o deploy falha

Fluxo correto, sempre nesta ordem:

1. Leia o log da falha: `turbodeploy logs -d <deploymentId>`. As linhas de erro
   vêm em vermelho, com o passo entre colchetes.
2. Identifique o passo que quebrou — é ele que diz de que tipo é o problema.
3. Corrija o código no repositório.
4. Publique de novo com `turbodeploy deploy` **somente se a pessoa autorizou**
   (regra 1). Caso contrário, relate o diagnóstico e a correção proposta.

Nunca tente "resolver" uma falha repetindo o deploy sem mudar nada.

**Erro de build** — falhou em `[build]` (ou antes, em `[detect]`/`[dockerfile]`).
A imagem nem chegou a ser gerada e o container nem subiu. Causas típicas:
dependência que não instala, erro de compilação/TypeScript, script `build` que
retorna diferente de zero, lockfile fora de sincronia. **A versão anterior
continua no ar** — o site não caiu.

**Erro de aplicação** — o build passou, o container subiu e falhou em `[health]`.
A mensagem é `A aplicação não respondeu em http://<container>:<porta>/ após N
tentativas`, seguida das últimas 50 linhas do container. Causas típicas, nesta
ordem de frequência:

- a aplicação não escuta na porta de `process.env.PORT` (a plataforma injeta
  `PORT` no container e checa exatamente essa porta);
- a aplicação escuta em `127.0.0.1`/`localhost` em vez de `0.0.0.0`;
- falta uma variável de ambiente que só existe na sua máquina — cadastre no
  painel (regra 3) e publique de novo;
- crash no boot (a stack aparece nas 50 linhas do container).

Qualquer resposta HTTP conta como saudável, inclusive 404 e 500 — se o health
check falhou, o processo não está aceitando conexões de verdade.

### Rollback

Use quando uma versão nova subiu e quebrou em produção, e a prioridade é voltar
ao estado anterior. **Não** use para corrigir um deploy que falhou no build: se
o deploy falhou, a versão anterior nunca saiu do ar.

```bash
turbodeploy rollback                  # volta para a versão anterior; pede confirmação
turbodeploy rollback <deploymentId>   # volta para um deployment específico
```

Prefira a forma sem argumento: a CLI escolhe o deployment mais recente que tenha
imagem publicada e seja diferente do que está no ar, e mostra commit, imagem e
data antes de pedir "sim". A forma com id exige o **id completo** (o painel
mostra; a tabela do `status` só mostra os 8 primeiros caracteres). Rollback cria
um novo deployment (trigger `ROLLBACK`) que reimplanta aquela imagem — nada é
apagado.

`-y` pula a confirmação. Como agente, **não use `-y`** a menos que a pessoa tenha
dito explicitamente qual deployment restaurar.

### Comandos

| Comando | O que faz |
| --- | --- |
| `turbodeploy login` | Autentica (prompt interativo) e grava o token em `~/.config/turbodeploy/config.json`. Não rode em automação. |
| `turbodeploy login --api-url <url>` | O mesmo, apontando para outra API. |
| `turbodeploy orgs` | Lista as organizações da pessoa (`★` = pessoal). Só leitura, seguro de rodar. |
| `turbodeploy init` | Cria o projeto na plataforma e grava `turbodeploy.json`. Já foi feito aqui. |
| `turbodeploy init --name "<nome>"` | Idem, com nome explícito (padrão: nome da pasta). |
| `turbodeploy init --org <slug>` | Idem, escolhendo a organização dona. Sem a flag e sem terminal, usa a pessoal. |
| `turbodeploy deploy` | Empacota, envia e acompanha o deploy até o fim. |
| `turbodeploy deploy --yes` | Sem perguntas — só muda algo se o diretório ainda não estiver vinculado. |
| `turbodeploy status` | Projeto, URL, framework, porta e os 5 últimos deploys. |
| `turbodeploy logs` | Logs do deployment mais recente. |
| `turbodeploy logs -f` | Acompanha os logs ao vivo até o deployment terminar. |
| `turbodeploy logs -d <id>` | Logs de um deployment específico. |
| `turbodeploy rollback [id]` | Reimplanta a imagem de um deployment anterior. |
| `turbodeploy rollback [id] --yes` | Idem, sem confirmação. |
| `turbodeploy --help` | Ajuda geral. `<comando> --help` mostra as flags de um comando. |
| `turbodeploy --version` | Versão da CLI. |

Não existem outros comandos. Em particular, não existe comando de CLI para
variáveis de ambiente, domínios, cancelar deploy, reiniciar ou excluir projeto,
nem para criar organização, convidar membro ou mudar papel — isso tudo é no
painel web. `orgs` só lista.

### Erros comuns e o que significam

| Mensagem | Significado | O que fazer |
| --- | --- | --- |
| `Você ainda não está autenticado.` | Não há token: nem `TURBODEPLOY_TOKEN` no ambiente, nem `~/.config/turbodeploy/config.json`. | Peça para a pessoa rodar `turbodeploy login`. Não rode você. |
| `Sessão inválida ou expirada.` (HTTP 401) | O token existe mas foi revogado ou é de outra API. | Peça um novo `turbodeploy login`. Não tente adivinhar tokens. |
| `Já existe um deploy em andamento neste projeto (<id>).` (HTTP 409) | A plataforma serializa deploys por projeto. | Acompanhe o que está rodando: `turbodeploy logs -f -d <id>`. Espere terminar e publique de novo. Cancelar só pelo painel. |
| `O bundle enviado é grande demais para a API.` (HTTP 413) / `Bundle maior que o limite de 100MB` | O `tar.gz` passou do limite de upload (100 MB por padrão). | Ache o que é pesado no diretório (artefatos, mídia, dumps), tire do repositório. Nunca contorne as exclusões. A CLI já avisa "Bundle grande" acima de 50 MB. |
| `Deploy falhou após <tempo>` + status `Falhou` (FAILED) | O pipeline quebrou. | `turbodeploy logs -d <id>`, identifique build vs aplicação (acima), corrija, republique só com autorização. |
| `Deploy terminou como Parado — esta versão não está no ar.` (STOPPED) | Outro deploy mais novo assumiu, ou a aplicação foi parada. | `turbodeploy status` para ver qual deployment está no ar (marcado com ●). |
| `Esse deployment não tem imagem publicada — não dá para fazer rollback para ele.` | O alvo do rollback nunca concluiu o build. | Rode `turbodeploy rollback` sem argumento e deixe a CLI escolher um alvo válido. |
| `Não encontrei um deployment anterior com imagem disponível.` | Só existe uma versão com imagem — não há para onde voltar. | Corrija o código e publique. Rollback não é opção aqui. |
| `Não foi possível conectar em http://localhost:4000.` | API fora do ar, URL errada ou rede bloqueada. | Confirme se `http://localhost:4000` responde. Não troque a URL por conta própria. |
| `Tempo limite excedido ao falar com http://localhost:4000.` | API lenta ou sobrecarregada (timeout de 30s; upload tem 10 min). | Tente de novo em instantes; se persistir, avise a pessoa. |
| `Este diretório não está vinculado a nenhum projeto TurboDeploy.` | Falta `turbodeploy.json` — provavelmente você está na pasta errada. | Volte para a raiz do repositório. Só rode `turbodeploy init` se a pessoa pedir um projeto novo. |
| `Tempo limite excedido aguardando o deployment terminar.` | Passou de 30 min de acompanhamento. | O deploy continua no servidor: `turbodeploy logs -f -d <id>`. |

### Códigos de saída

| Código | Quando |
| --- | --- |
| `0` | Comando concluiu bem. No `deploy`/`rollback`, significa status final `RUNNING` — a versão está no ar. |
| `1` | Qualquer erro: falha de autenticação, erro de rede, 4xx/5xx da API, deploy `FAILED`/`CANCELLED`/`STOPPED`, `logs -f` que terminou em status diferente de `RUNNING`, comando inexistente. |
| `130` | `Ctrl+C` durante o acompanhamento. O deployment **continua rodando no servidor** — isso não cancela nada. |

Em script, trate qualquer código diferente de `0` como falha e leia o log antes
de agir. Para depurar um erro inesperado, `TD_DEBUG=1` mostra o stack trace
completo.

### Ambiente

| Variável | Para que serve |
| --- | --- |
| `TURBODEPLOY_TOKEN` | Token de API (`td_…`). Tem prioridade sobre o arquivo de config. É assim que se autentica em CI. |
| `TURBODEPLOY_API_URL` | Sobrescreve a URL da API. |
| `TD_DEBUG=1` | Mostra stack traces completos. |
| `NO_COLOR` | Desliga as cores — útil quando você vai reprocessar a saída. |

<!-- Gerado por `turbodeploy agents` (CLI 0.1.0) em 2026-07-31T19:01:21Z. Edite o template, não este bloco. -->
<!-- TURBODEPLOY:END -->
