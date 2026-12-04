# Ligando o formulário ao Google Sheets

Leva uns 5 minutos. Você só faz isso uma vez.

## 1. Criar a planilha e colar o script

1. Crie uma planilha nova no Google Sheets (ex.: "Tacacá Awards — Votos").
2. Menu **Extensões → Apps Script**.
3. Apague o conteúdo de `Code.gs` e cole todo o arquivo [`apps-script/Code.gs`](apps-script/Code.gs) deste projeto. Salve (Ctrl+S).

## 2. Criar as abas "Votos", "Enviados" e "Resultados"

1. No editor do Apps Script, escolha a função **`setup`** no seletor ao lado de "Executar" e clique em **Executar**.
2. Na primeira vez o Google pede autorização: **Revisar permissões → sua conta → Avançado → Acessar (não seguro) → Permitir**. É o seu próprio script acessando a sua planilha.
3. Volte à planilha: devem existir as abas **Votos** (vazia, só o cabeçalho), **Enviados** (só o cabeçalho "Já enviaram") e **Resultados** (indicados × categorias, com contagem e o mais votado destacado em dourado).

Pode rodar o `setup` de novo quando quiser: ele não apaga votos nem a lista de quem enviou.

## 3. Publicar como App da Web

1. No editor: **Implantar → Nova implantação**.
2. Engrenagem ⚙ ao lado de "Selecionar tipo" → **App da Web**.
3. Preencha:
   - **Executar como:** Eu
   - **Quem pode acessar:** Qualquer pessoa
4. **Implantar** e copie a **URL do app da Web** (termina em `/exec`).
5. Teste: abrir essa URL no navegador deve mostrar `{"ok":true,"service":"tacaca-awards",...,"sent":[]}`. O `sent` é a lista de quem já votou, que o site usa para mostrar essas pessoas em cinza.

## 4. Colocar a URL no site

- **Local:** crie o arquivo `.env.local` na raiz do projeto com
  `VITE_SHEETS_URL=https://script.google.com/macros/s/.../exec`
- **Vercel:** Project → Settings → Environment Variables → `VITE_SHEETS_URL` com a mesma URL (Production e Preview). Faça um novo deploy depois de salvar, porque a variável entra no build.

## Se mudar o script depois

Edite o código, depois **Implantar → Gerenciar implantações → ✏️ editar → Versão: Nova versão → Implantar**. Assim a URL continua a mesma. Uma "Nova implantação" geraria outra URL.

## Como ler os resultados

- Aba **Votos**: uma linha por cédula, com o escolhido em cada categoria. Não tem data/hora e as linhas ficam embaralhadas, de propósito: assim não dá para descobrir quem votou em quem.
- Aba **Enviados**: só os nomes de quem já votou, em ordem alfabética.
- Aba **Resultados**: contagem de cada indicado em cada categoria (fórmulas que funcionam em qualquer idioma da planilha) e o total de votos por categoria. O mais votado de cada coluna fica em dourado.
- Para "zerar" depois de testar: apague as linhas de dados das abas **Votos** e **Enviados** (mantenha a linha 1, o cabeçalho de cada uma).
- Para liberar alguém votar de novo (por exemplo, se outra pessoa usou o nome dela): apague o nome da aba **Enviados**. O voto que já entrou continua na aba Votos, porque não dá para saber qual linha é dele.

## Regras que o script aplica

- Recusa votos a partir de **16/12/2026 às 20h (Brasília)**.
- Só aceita cédulas completas (15 categorias) com nomes da lista.
- Cada pessoa vota uma vez: o site pede o nome antes do envio, e o script recusa nomes fora da lista ou que já estão em **Enviados**.
- O nome não é gravado junto com os votos.
