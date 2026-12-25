# Building game

A library for my world ideas. Each world is one group: places you can walk the camera through in 3D, the story behind them, and the game that uses them. Every 3D object goes into one shared kit, so the next world can reuse it.

Next to the library there is a harness: it helps AI turn a rough game idea into a design and a small playable browser prototype, made for someone who has never designed a game.

The harness is a process, a knowledge base and a set of AI roles that check each other. It has three jobs:

- Fill in the game design knowledge the owner does not have.
- Block low-effort AI games: dull core loops, copied ideas, made-up numbers.
- Get to a playable test early, so weak ideas are dropped early.

**Currently at step 2 of 5.** It is not yet proven that the harness makes better games than AI working alone. Step 4 answers that.

## Run the web app

Needs Node.js 22. There is nothing to install.

```
npm start
```

Open http://localhost:4310. The app only listens on this machine. Stop it with `Ctrl + C`. Pictures of real games load from Wikipedia, so they need an internet connection.

Run the automated tests:

```
npm test
```

## What is in the app

The app's text is in Vietnamese. Everything is in the left column: click an item and its parts open below it. Press `/` to search; accents are optional. The light/dark switch and the button for a new game are at the bottom of the column.

| Item | What it shows |
|---|---|
| Tất cả (Home) | Every world with its places, the objects, then the games |
| A world, such as Downstream | Its places in 3D, then the story and design pages of its game |
| Kho đồ vật (Objects) | Every shared 3D object standing alone, to look at from all sides |
| One game | Genre, gameplay, story, screens, art and sound, playable prototype, reviews, notes |
| Báo cáo (Reports) | Progress, results of each step, decisions, original working notes |
| Bản đồ thể loại (Genre map) | 37 genres, co-op, themes, visual styles, storytelling, structure |
| Các vai (Roles) | Who makes, who reviews, and which step calls which role |
| Hồ sơ đầy đủ (Full profiles) | Core loop, signs, example games, common mistakes, how to prototype |

## How to use it

1. Read the reports to see where the project stands.
2. Open the sample game *Một luồng đèn* (`games/one-beam`), go to `Chơi thử`, play, and write a note next to the game.
3. For a new idea, click `Tạo mới` and choose a 3D world or a game. The app creates a folder and saves the idea.
4. Open Claude Code in this folder and ask it to continue that world or game. The app only shows files and saves notes; it does not call AI.

## Worlds

```
worlds/kit/                 Shared by every world
  objects.js                The yard with every object. Add a new object here too
  ancient.js                Dong Son age objects: stilt house, bronze drum, trunk coffin, citadel parts, fire, rain
  film.js                   Realistic look for maps that set `film`: ground mist, fire glow, contact shadows, bloom
  plants.js props.js buildings.js stone-and-glass.js water.js land.js
  craft.js                  Shared material, noise, soft shapes
  main.js index.html        Opens one map: sky, light, camera views
  vendor/                   Three.js 0.188.0, MIT licence, only the four files in use
worlds/downstream/
  world.json                Title, the game it belongs to, list of maps with their story line
  maps/                     One file per place: land, colours, light, views, what stands where
worlds/unrisen/
  look.js                   Light, mist and wet surfaces shared by its four places
  story.md                  Story page, opened from the left column when world.json has `"story"`
```

To add a place, add its file to `maps/` and its line to `world.json`. Link a world to its game with `"game": "<folder in games/>"`.

All shapes are made in code. There are no model or image files. The pictures on the cards are taken by the 3D page itself the first time a place is opened on a wide screen, and kept in `.pictures/`, which is not in git.

A map can fill the screen: `http://localhost:4310/worlds/kit/index.html?world=downstream&map=lantern`.

## Process for one game

Idea → place the genre → choose a direction → core loop → prototype with simple shapes → owner plays → fix or drop → story, screens, art → fuller prototype → save.

No long story and no polished art until the core loop works. Dropping a weak idea is a good result, as long as the reason is written down.

## Folders

```
BRIEF.md          Original brief. Section 1 is the owner's prompt, word for word
decisions.json    Decisions already made
reports/          Reports shown in the app
worlds/           One folder per world, plus the shared kit
games/            One folder per game
knowledge/genres/ Full genre profiles. FORMAT.md describes the format
research/step-1/  Research on genres, co-op and roles
web/              Server and web app
```

Inside a game folder (`one-beam` as the example):

```
game.json              Parts shown in the left column, cover, status, versions
01-direction.md        Directions considered
02-gameplay.md         Rules and core loop
03-story.md            Story
04-screens.md          Screens and interface
05-art-and-sound.md    Art and sound
06-cuts-and-risks.md   What was cut, and the risks
07-creatures.md        Extra page, only in one-beam
assets/                Images and sounds
prototype/             Playable version and simulation
reviews/               Findings from each reviewing role
notes.json             The owner's notes
```

A new `.json` file in `knowledge/genres/` or a new `.md` file in `reports/` shows up in the app by itself.

## Conventions

- File names, folder names, ids and guides are in English. Reports and text shown in the app are in Vietnamese.
- A number nobody has playtested is marked "đoán" (guess). A claim whose source was not opened is marked "chưa kiểm" (unchecked).
- Learn how real games work. Do not copy their characters, art, names or stories.
- API keys stay in `.env`, never in git.
