# Zahlédnuto

🇨🇿 [Česky](#česky) · 🇬🇧 [English](#english)

![Nástěnka s lístečky / Pinboard with notes](nahled.png)

*Na obrázku jsou vymyšlená data. / The picture shows made-up data.*

# Česky

Znáš to: jdeš kolem, něco zahlédneš nebo zaslechneš, chceš se k tomu vrátit a za hodinu je to pryč. Tahle karta je nástěnka na takové útržky. Připneš pár slov a zbytek doplníš, až bude čas.

## Co umí

- barevné lístečky podle druhu: viděno, zaslechnuto, ochutnat, místo, akce
- když nejsi doma, uloží k lístečku i polohu, kde tě to napadlo; jde to vypnout
- **🎲 Vytáhni jeden** vybere náhodný lísteček, když nevíš, co podniknout
- poznámka, odkaz do mapy a přehled toho, co už máš zažité
- přesun do karty [Cíle a přání](https://github.com/tomaszbrna/ha-cile-a-prani), pokud ji používáš

## Instalace

Potřebuješ integraci **Místní seznam úkolů** (Local to-do) a v ní seznam `Zahlédnuto`, z něj vznikne `todo.zahlednuto`.

1. Stáhni [`zahlednuto.js`](zahlednuto.js) a nahraj ho v HA do složky `config/www/`.
2. V nastavení dashboardů otevři **Zdroje** a přidej `/local/zahlednuto.js` jako JavaScript modul.
3. Přidej na dashboard kartu:

```yaml
type: custom:zahlednuto-card
entity: todo.zahlednuto
person: person.tvoje_jmeno
```

Kdo používá HACS, může místo prvních dvou kroků přidat `https://github.com/tomaszbrna/ha-zahlednuto` jako vlastní repozitář typu Dashboard.

## Nastavení

| Volba | Co dělá |
|---|---|
| `entity` | seznam, do kterého se lístečky ukládají |
| `person` | osoba, jejíž poloha se k lístečku uloží |
| `goals` | seznam pro přesun do Cílů a přání, výchozí je `todo.cile_a_prani` |
| `title` | nadpis karty |

Lístečky i polohy zůstávají v tvém Home Assistantu. Ven jde poloha jen tehdy, když ťukneš na Mapa a otevřeš ji v Mapy.cz.

## Licence

MIT. Karta vznikla pro osobní použití s pomocí AI (Claude).

# English

You pass by, notice or overhear something, want to come back to it, and an hour later it's gone. This card is a pinboard for such snippets. Pin a few words now and add the rest when you have time.

The card's texts are in Czech only.

## Features

- coloured notes by kind: seen, overheard, taste, place, event
- away from home it also saves the location where the idea struck you; you can turn that off
- **🎲 Vytáhni jeden** ("pull one out") picks a random note when you don't know what to do
- a comment, a map link and a list of what you have already experienced
- moving a note to the [Cíle a přání](https://github.com/tomaszbrna/ha-cile-a-prani) card, if you use it

## Installation

You need the **Local to-do** integration with a list named `Zahlédnuto`, which creates `todo.zahlednuto`.

1. Download [`zahlednuto.js`](zahlednuto.js) and copy it to `config/www/` in Home Assistant.
2. In the dashboard settings open **Resources** and add `/local/zahlednuto.js` as a JavaScript module.
3. Add the card to a dashboard:

```yaml
type: custom:zahlednuto-card
entity: todo.zahlednuto
person: person.tvoje_jmeno
```

If you use HACS, you can replace the first two steps by adding `https://github.com/tomaszbrna/ha-zahlednuto` as a custom repository of type Dashboard.

## Options

| Option | What it does |
|---|---|
| `entity` | to-do list that stores the notes |
| `person` | person whose location is saved with a note |
| `goals` | list for moving notes to Cíle a přání, `todo.cile_a_prani` by default |
| `title` | card title |

Notes and locations stay in your Home Assistant. A location leaves it only when you tap the map link, which opens Mapy.cz.

## Licence

MIT. Made for personal use with the help of AI (Claude).
