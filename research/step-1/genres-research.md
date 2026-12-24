# Step 1a: gameplay genre list, research notes

Status: round 2 of 3, 2026-12-24. Data, sources and per-item answers to the critique: `genres.json` (`critiqueResponse`).

## Method

1. Opened store, database, encyclopedia, academic, design and player-motivation pages and noted how each divides games.
2. Ran every candidate label through one inclusion rule, including the rejected ones.
3. Round 2: rewrote the rule and the must-have signs after the critique, rechecked every example against its own signs, and re-ran the critic's 44 games.

## Inclusion rule

A gameplay genre is a pair: **what the player repeatedly does** and **what makes that hard**.

| Test | Question |
|---|---|
| Swap | Change setting, art and story. Does the play stay the same? |
| Loop | Is there one repeated action, and can it be done badly with a worse result in the game? |
| Difference | Does the main action or the source of difficulty differ from every other genre? Restart style, level layout, player count and camera do not count. |
| Single | Does the loop stand alone, or is it two genres combined? |
| Attested | Does an opened source name it as a kind of game, and do at least two real games centre on it? |

The core comes from Ernest Adams: genre is "what challenges face the player and what actions he takes to overcome those challenges". The tests are ours.

The rule yields 37 genres (31 in round 1). No target number was used.

## What changed in round 2

- **Pressure became "what makes it hard".** Idle passes because a poor purchase costs waiting time. Creation toys, chore games and walking simulators still fail, because they cannot be done badly.
- **Six genres split out by the difference test:** aim and release, typing, hidden object, word building, photography, real-time tactics. The critic did not ask for word building. The same test forces it.
- **Arcade reflex** is now defined by one or two inputs and immediate reaction. "Play until you lose" is only a structure tag.
- **Sports** now means contesting a ball to score. Golf and bowling moved to aim and release.
- **Examples replaced:** Undertale, The Witcher 3, Vampire Survivors, Wii Sports, Doki Doki Literature Club!, Phoenix Wright, Armello, Papers, Please, Zynga Poker.
- **`noMatch`** defines when no genre fits and what to tell the owner.
- **Axes:** structure is six separate questions, theme splits into setting, mood and subject, and narrative splits into shape and delivery.

## What the sources say

| Source | How it divides | Top level |
|---|---|---|
| Apple App Store | Flat list, up to two per game | 12 printed as examples |
| Google Play | Flat list, mixes in casual and educational | 17 |
| Steam developer labels (2019 sample, Game Studies paper) | Short list, mixes in Indie and Early Access | 12 |
| RAWG | Flat list, mixes in Indie, Family, MMO | 19 |
| IGDB API | Separate fields: genre, theme, perspective, mode | not listed on the page |
| Wikipedia list | Families with sub-genres, plus catch-all sections | 9 |
| Wolf 2001 (via a blog) | Fine-grained types of interactivity | 42 entries, 2 only cross-references |
| Lee et al. 2014 (abstract) | 12 facets, 358 foci | facets, not genres |
| Apperley 2006, Clarke et al. 2015 (abstracts) | Critiques, no list | none |
| Adams 2009 (column) | Genre, setting, audience, theme, purpose are independent | 5 dimensions |
| Quantic Foundry (secondary) | 12 motivations in 6 pairs | not a genre list |

Apperley is cited as a critique, not as a basis: the abstract ends by proposing an interplay of two approaches.

## Main disagreements and our choice

- **Mixed list or separate axes.** Stores and RAWG mix; IGDB, Adams and Lee et al. separate. We separate.
- **Roguelike, metroidvania, open world, sandbox.** Structure. They describe arrangement, not an action and a difficulty.
- **Horror.** Theme. Wikipedia says it is recognised by narrative elements.
- **Puzzle.** Wikipedia keeps Tetris, hidden object, word games, Angry Birds and Breakout inside it. We split them, because what makes each hard is different. Wikipedia's own navigation box files Breakout-style games under arcade.
- **Real-time tactics.** Sometimes treated as part of RTS. We separate it, as we already do for the turn-based pair.

## Stress test

44 games, placed by the maker: 37 clear, 2 ambiguous (FTL, Loop Hero), 5 with no match (Undertale, Katamari Damacy, Mario Paint, Townscaper, PowerWash Simulator). The critic's round 1 result was 30, 9 and 5. The critic should place them again independently.

Katamari fails only the attested test: it has a loop, but no opened source names it.

## Still disputable

1. **RPG**: fights often borrow another genre's loop; only character growth is its own.
2. **Undertale**: most people call it an RPG. By our signs RPG is only the nearest match.
3. **Gambling** passes the rule, but we advise against it as a main genre. The owner decides.
4. **Splitting the puzzle family** goes against Wikipedia.

Awkward for a small single-player 2D browser prototype: MOBA and social deduction (not fit); fighting, RPG, turn-based strategy, RTS and vehicle simulation (hard). These levels are guesses.

## Not verified

- Steam's tag page and Steam app ids: the network blocks both. All `steamAppId` values are null; unverified Wikidata candidates are in `steamAppIdFromWikidata`.
- MobyGames, IGDB's genre page, Quantic Foundry and Adams's textbook returned HTTP 403.
- Three academic papers were read as abstracts only, and Wolf through a blog.
- Signs, difficulty statements, feelings and tell-apart rules are our own wording. The example check is the maker's own, from Wikipedia introductions and general knowledge.
