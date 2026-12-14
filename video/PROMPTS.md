# Tacacá Awards: teaser da votação

Vertical 9:16, cerca de 45s, para o grupo do WhatsApp. Objetivo: votos até 16/12 às 20h.

## Configuração no AI Studio (igual para todas as cenas)

- Modelo **Veo 3.1**, proporção **9:16**, **8 segundos**, **1080p**.
  Todas em 8s: os melhores 4s de cada uma são escolhidos na edição (`in` em `video/edit.json`).
- **Negative prompt** (se a interface tiver o campo, cole em todas):
  ```
  text, letters, words, numbers, subtitles, captions, logos, watermarks, signs, human faces, crowd faces, music, singing, dialogue, speech, voiceover
  ```
  Se não tiver o campo, gere assim mesmo: o prompt já descreve só o que deve aparecer.
- Gere 2 ou 3 versões e salve a melhor como `video/clips/01.mp4`, `02.mp4`… (o número é o da cena).

Títulos, datas e nomes entram na edição. Os efeitos sonoros de cada cena ficam; a música entra por cima.

## Linha do tempo

| Cena | No vídeo final | Texto na edição |
|---|---|---|
| 01 Abertura | 8s | *Em 2026, 14 pessoas sobreviveram a mais um ano juntas.* / *Alguém precisa ser premiado por isso.* |
| 02 Gado | 4s | **O mais romântico do ano** |
| 03 Drinks | 4s | **O mais cachaceiro** |
| 04 Aniversário | 4s | **O mais fura-rolê** |
| 05 Aeroporto | 4s | **O mais provável de ser preso** |
| 06 Flash | 4s | **Calouro do ano** |
| 07 Indicados | 6.5s | Feita na edição com as fotos (não gerar) |
| 08 Final | 8s + 2.5s parado | Logo, QR code, link e datas |

---

## 01 Abertura

```
Slow cinematic push-in through a dark, empty, luxurious theater with rows of vacant red velvet seats fading into shadow. A single warm golden spotlight snaps on with an audible clunk, revealing a sealed plain gold envelope resting on a black velvet pedestal at center stage. Dust particles float in the beam. The camera keeps gliding toward the envelope and settles in a close-up as the light hums.
Cinematic awards-ceremony look: deep black surroundings lit by warm gold light, shallow depth of field, soft anamorphic lens flares, subtle film grain. Vertical framing.
Audio: deep theater ambience, the heavy clunk of a spotlight turning on, a low electrical hum, a distant murmur fading into silence.
```

## 02 Gado

```
A majestic cow wearing an oversized black bow tie around its neck walks proudly down a red carpet toward the camera at a glamorous nighttime awards ceremony. Bright paparazzi camera flashes burst from the darkness on both sides; the photographers are only silhouettes and raised cameras. Slow motion, low angle; the cow looks dignified and completely serious.
Cinematic awards-ceremony look: deep black surroundings lit by warm gold light, shallow depth of field, soft anamorphic lens flares, subtle film grain, elegant and slightly absurd. Vertical framing.
Audio: rapid camera shutter clicks and flash pops, a single calm moo.
```

## 03 Drinks

```
Slow-motion extreme close-up of a golden caipirinha being poured from a gold cocktail shaker into a crystal glass full of ice, splashing dramatically. The camera then glides sideways along a dark marble bar revealing a long row of identical full drinks, far too many for one night.
Cinematic awards-ceremony look: deep black surroundings lit by warm gold light, shallow depth of field, soft anamorphic lens flares, subtle film grain, elegant and slightly absurd. Only a hand holding the shaker is visible. Vertical framing.
Audio: liquid pouring over ice, ice cracking, glasses clinking softly.
```

## 04 Aniversário

```
A lively bar table at night covered with beer bottles and snacks; in the out-of-focus foreground, hands raise glasses in a toast. The focus shifts to a single empty chair at the end of the table, lit by a gold spotlight. On the seat lies a smartphone whose screen shows a single minimalist glowing birthday cake icon on a pure black background. Slow dolly-in toward the empty chair.
Cinematic awards-ceremony look: deep black surroundings lit by warm gold light, shallow depth of field, soft anamorphic lens flares, subtle film grain, elegant and slightly absurd. Only hands are visible. Vertical framing.
Audio: bar chatter and clinking glasses that fade away as a single soft phone notification chime plays.
```

## 05 Aeroporto

```
An airport security checkpoint at night, tense and cinematic. A carry-on suitcase with a white wedding bouquet strapped on top slides along the X-ray conveyor belt. A red warning light starts flashing and a white-gloved hand firmly stops the suitcase. Dramatic slow push-in on the bouquet.
Cinematic look: deep black surroundings lit by warm gold light and flashing red, shallow depth of field, soft anamorphic lens flares, subtle film grain, elegant and slightly absurd. Only the gloved hand is visible. Vertical framing.
Audio: conveyor belt rumble, a sharp security alarm beep.
```

## 06 Flash

```
A vintage camera on a wooden tripod in a dark room fires a huge flash toward the lens, flooding the frame with warm white-gold light, then fires again and again in rhythm. Between flashes, blurred silhouettes of a party glow in the background. Slow handheld orbit around the camera.
Cinematic awards-ceremony look: deep black surroundings lit by warm gold light, shallow depth of field, soft anamorphic lens flares, subtle film grain, elegant. Vertical framing.
Audio: the rising whine of a flash charging, loud flash pops, a muffled party in the background.
```

## 08 Final

```
A gold award statuette slowly rotates on a black pedestal under a single spotlight in the lower half of the frame. The camera pulls back slowly as heavy dark-red velvet curtains begin to close from both sides, while golden confetti drifts down through the beam. The upper half of the frame stays dark and empty.
Cinematic awards-ceremony look: deep black surroundings lit by warm gold light, shallow depth of field, soft anamorphic lens flares, subtle film grain, elegant. Vertical framing.
Audio: soft confetti falling, the swoosh of heavy curtains, a distant crowd beginning to applaud.
```

## Se algo der errado

- **Apareceu texto ou letra:** gere de novo. Se for só um trecho, escolho outros 4s na edição.
- **Apareceu rosto:** gere de novo. Um rosto desfocado no fundo pode ficar.
- **A vaca não entende a gravata:** troque por "a golden necklace with a large bow".
- **Música ou voz no áudio do Veo:** pode ficar; eu abaixo o som do clipe na edição.
