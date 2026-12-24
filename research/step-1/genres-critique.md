# Step 1a: critique of the genre list

Critic pass, 2026-12-24. Reviewed `genres.json` and `genres-research.md` against `BRIEF.md` section 1. The maker's files were not changed.

**Verdict.** The sources are honest and the approach (gameplay separate from other axes) is sound. The weak part is the criteria: several example games fail the "must-have" signs of the genre they represent, and the inclusion rule is applied strictly to rejected labels but loosely to some accepted ones. Part 2 of the brief scores ideas against these signs, so fix this before the owner signs off.

Evidence labels: **[source]** = I opened the page; **[file]** = visible in the maker's data; **[judgment]** = my reasoning or general game knowledge.

## Must-fix

### M1. Example games fail their own genre's criteria

Effect on the owner: the owner cannot spot this, and match scores would be wrong even for the model games.

| Location | Rule in the file | What the game does | Fix |
|---|---|---|---|
| `rpg` > Undertale | "Cách nâng quyết định phần lớn thắng thua" | Battles are bullet-hell dodging, and the game can be cleared without killing any enemy; EXP comes from killing [source: Wikipedia, Undertale] | Replace as a model example, or keep it labelled as an exception. A Pokémon game is a cleaner fit |
| `management` > Factorio | "Điều khiển hệ thống, không điều khiển một nhân vật" | Player is an engineer who gathers, crafts and fights off creatures [source: Factorio] | Reword the sign: "phần lớn quyết định là về hệ thống" |
| `interactive-story` > Phoenix Wright | "Không có đố chặn đường, chuyện đi tiếp dù chọn gì" | Wrong evidence costs marks; losing all means a guilty verdict and a restart. The page calls the game linear [source: Phoenix Wright] | Move to `adventure`; use Detroit: Become Human here (already in the narrative axis) |
| `life-sim` > Tamagotchi, The Sims | Told apart from survival by "Bỏ bê thì buồn hoặc chậm lại, không phải chết" | Neglected Tamagotchi pets die; neglected Sims can die [source: both pages] | Tell apart by the main activity: caring and daily routine versus gathering and crafting to stay alive |
| `gambling` > Zynga Poker | "Kết quả chủ yếu do may rủi"; and "Cách chơi khéo thay đổi hẳn kết quả thì là đánh bài" | It is Texas Hold 'em [source]; the maker's own note says "có kỹ năng" [file]. By the file's own test it is `card` | Replace with a chance-led game |
| `board` > Armello | "Không phụ thuộc bài giấu trên tay"; versus tactics: "luật đối xứng" | Uses cards drawn from a deck, dice, and heroes with different strengths [source: Armello] | Replace. `board` has only two examples, so this leaves one clean one; add two |

Softer case: Doki Doki Literature Club! is listed under "Lựa chọn có hậu quả nhìn thấy được", but its page says choices "ultimately have little effect on the outcome" [source]. Label it an exception.

**Process fix:** score every example against its own signs before publishing. A model example should pass all of them, or say which one it breaks.

### M2. The "pressure" test is applied unevenly

- Location: `inclusionRule.tests[loop]`; `idle`; `interactive-story`; rejected Sandbox and Walking simulator.
- Evidence [file]: sandbox is rejected because it has "no imposed pressure". `idle` is accepted, yet its entry names no pressure and says "chẳng cần cố" and "Gần như không thể làm hỏng". `interactive-story` passes on "không biết chọn vậy sẽ ra sao", which the maker admits is weak.
- Effect: the owner gets a rule that cannot predict the list, and later genres will be argued case by case.
- Fix: widen the second half from "sức ép" to "điều gì làm lựa chọn trở nên khó" (danger, scarcity, waiting cost, unknown consequence). Then name it explicitly in all 31 entries. Idle passes on opportunity cost; walking simulators still fail.

### M3. The "difference" test is applied unevenly

The test says skill in one genre must not carry over to another; otherwise the label is a sub-type.

- **Typing** is filed under `arcade-reflex`, but typing skill is not reflex skill [judgment]. Wikipedia gives typing games their own entry [source: wiki-list].
- **Hidden object** is filed under `puzzle`, whose sign says "Khó vì phải hiểu". Hidden object is visual search [source: wiki-list definition], so it fails that sign.
- **Arcade reflex versus platformer** is decided by "chạy tới khi thua", which is the structure tag `endless`. Roguelike was refused as a genre for resting on the same kind of feature. A jumping endless runner changes genre only because of its structure.
- Effect: ideas of these kinds get scored against signs that do not describe them.
- Fix: reword the test to "khác việc làm chính hoặc khác thứ làm nó khó", and use it for all entries. Define `arcade-reflex` by action (one or two inputs, immediate reaction), leaving "until you lose" to `endless`. Either split hidden object out or give sub-types their own signs.

### M4. Some well-known games land nowhere, and there is no rule for that

- Evidence: the stress test below. Five of 44 games fit no entry: Katamari Damacy, Mario Paint, Townscaper, Pokémon Snap, PowerWash Simulator. Photography has its own section in the maker's main source, and that page's navigation box also lists Job, Pinball and Falling-sand [source: wiki-list]. None of these four appears in `genres` or `rejected`.
- Effect: an owner idea such as "a relaxing cleaning game" or "a drawing toy" would be forced into a wrong genre.
- Fix:
  1. Add an explicit result: "không khớp thể loại nào", with the nearest entries and what is missing.
  2. Run photography, job/chore simulation, creation toy and physics aiming through the five tests and record each outcome.
  3. My recommendation: add **aim-and-release physics** (Angry Birds, Peggle; perhaps golf and pool). The action is setting angle and force, the difficulty is limited shots plus imprecise physics, and it suits a small 2D browser prototype. Creation toys look like `sandbox`, but the file must then say what the main genre is when only a structure tag applies.

## Should-fix

| # | Location | Problem and effect | Fix |
|---|---|---|---|
| S1 | `rts` sub-type "real-time tactics (không xây nhà)" | Contradicts the must-have sign "Có thu tài nguyên và ra quân" [file]. FTL-like and squad ideas have no clean home | Drop the sign to "hay gặp", or make real-time tactics separate |
| S2 | `otherAxes.structure`, group "góc nhìn" | Side, top and first-person only. No third-person or angled view, so Dark Souls and Mario Kart 8, both examples in the file, cannot be tagged | Add both |
| S3 | `otherAxes.structure` | One list holds six different questions (`group` shows them). A game needs several tags at once, but the file never says so | Present the six groups as separate questions; state "chọn một" or "chọn nhiều" for each |
| S4 | `otherAxes.theme` | Mixes place (western), mood (horror, "ấm áp"), subject (animals) and plot type (mystery). The maker's key source separates setting from theme, and uses "theme" for the message of the work [source: adams] | Allow several tags, or split setting from mood. Say that this axis is closer to Adams's "setting" |
| S5 | `otherAxes.narrative` | Mixes story shape (linear, branching) with delivery (wordless, environmental). Journey can be both linear and wordless | Allow one of each |
| S6 | `disagreements` | Wikipedia's list files Breakout-style games under **puzzle** [source: wiki-list, "Breakout clone game"]. The file cites only the navigation box, which says arcade | Add this disagreement; the owner asked for source differences to be stated |
| S7 | `disagreements`, `rejected`, `otherAxesNote`, `commonSubtypes` | English only or mostly English. The owner needs these to approve the list | Add Vietnamese for anything shown on the page |
| S8 | `sports` | Holds team ball games and single-stroke golf or bowling, which share no action. The maker admits it is "partly a theme" | Keep it if wanted, but record it as an exception to the rule; move single-stroke games if M4's physics entry is added |

## Minor

- `rhythm` > Friday Night Funkin' and `quiz` > Buzz! have no year, but the cited pages give 5 October 2020 (first release) and 21 October 2005 [source].
- `time-management` > Diner Dash says 2003; the cited page's infobox says 2005 [source]. The maker already warns that this year varies by source, so mark it on the entry.
- `inclusionRule.basis` lists Apperley. The quoted sentence is accurate, but the abstract ends by proposing an "interplay" of the two approaches, not gameplay-only genres [source]. Cite it as a critique, not as a basis.
- `moba` > Dota 2, "nhiều luật sâu hơn": vague and unsourced. Say something concrete or cut it.
- `tile-matching` sign 1 says pieces disappear; in merge games such as Threes they combine. Add "hoặc gộp lại".

## Sources: opened versus claimed

All 25 URLs opened (HTTP 200) and I compared the relevant text of each with its claim. **All 25 support what is claimed.** Problems are omissions, not false statements: S6 (Breakout), S4 (Adams's meaning of theme) and Apperley's conclusion.

- Counts confirmed: Apple 12, Google Play 17, Steam developer labels 12, Wolf 42, Wikipedia 9 families, Adams 5 dimensions, RAWG 19, Lee et al. 12 facets and 358 foci.
- Quotes confirmed: both Adams quotes, Apperley, Lee et al., Berlin Interpretation.
- Partial reads are disclosed. No main conclusion depends only on an abstract; the list rests on Wikipedia, Adams's column and the maker's own rule.
- The blocks are real: MobyGames, IGDB genres and Quantic Foundry returned 403 to me too, and Steam hosts did not connect. Steam ids remain unverified.

## Stress test

44 games: 30 clean, 9 ambiguous, 5 nowhere. I read Wikipedia introductions for most; placement is my judgment against the file's signs and tell-apart rules.

| Game | Lands in | Result |
|---|---|---|
| Vampire Survivors | shooter (+ run-based) | Clean; auto-fire variant is noted |
| Slay the Spire | card + run-based | Clean |
| Balatro | card + run-based | Clean |
| Hades | melee-action + run-based, rpg secondary | Clean |
| Stardew Valley | life-sim | Clean |
| Papers, Please | time-management, puzzle secondary | Clean; the mix is noted |
| Portal | puzzle | Clean |
| Getting Over It | platformer | Clean |
| Threes | tile-matching | Clean apart from the wording of sign 1 |
| Among Us | social-deduction | Clean |
| Flappy Bird | arcade-reflex | Clean |
| Snake | arcade-reflex | Clean |
| Pinball | arcade-reflex | Clean by signs, but never mentioned |
| Return of the Obra Dinn | adventure | Clean |
| Pokémon Red | rpg | Clean |
| Cookie Clicker | idle | Clean, subject to M2 |
| WarioWare | arcade-reflex + minigame-set | Clean |
| Pikmin | rts | Clean |
| Mini Metro | management | Clean |
| Crypt of the NecroDancer | rhythm + run-based | Clean |
| Superhot | shooter | Clean |
| Rocket League | sports | Clean |
| Outer Wilds | adventure + open-world | Clean |
| Untitled Goose Game | stealth, puzzle secondary | Clean |
| Kerbal Space Program | vehicle-sim, management secondary | Clean |
| Unpacking | puzzle | Clean |
| Agar.io | arcade-reflex | Clean |
| Detroit: Become Human | interactive-story | Clean |
| Celeste | platformer | Clean |
| Tetris | tile-matching | Clean |
| Undertale | rpg | Ambiguous: fails a must-have sign (M1) |
| Factorio | management | Ambiguous: fails a must-have sign (M1) |
| Lemmings | puzzle | Ambiguous: real-time, but the sign says not about speed |
| Peggle | puzzle or arcade-reflex | Ambiguous: aiming plus luck, no preset answer |
| Angry Birds | puzzle | Ambiguous: aiming skill, several solutions |
| The Typing of the Dead | arcade-reflex or shooter | Ambiguous: the skill is typing |
| FTL | rts, tactics or management | Ambiguous: pausable real time, one ship, no army building |
| Dorfromantik | board, tile-matching or puzzle | Ambiguous: no opponent, tiles do not clear, no preset answer |
| Loop Hero | auto-battler, card or rpg | Ambiguous: hero acts alone, player places cards |
| Katamari Damacy | - | **Nowhere**: roll, collect and grow; not until-you-lose |
| Mario Paint, Townscaper | - (sandbox tag only) | **Nowhere**: two games, creation without imposed pressure |
| Pokémon Snap | - | **Nowhere**: framing photos |
| PowerWash Simulator | - | **Nowhere**: one person doing a chore; not a system, vehicle or daily life |

## Example games

91 examples checked. Every cited page exists and matches its title. 86 years appear in the page's introduction. Of the other five: Tetris 1985 is supported by the puzzle page, Arena of Valor 2016 by its infobox, Diner Dash differs, and two are blank (see Minor). I checked the gameplay remark against the full page for about a dozen games, including Tekken 3 (sidestep), Into the Breach (telegraphed attacks), Thief (light and sound), Dota Auto Chess (started the genre), Super Auto Pets (browser version) and AdVenture Capitalist (offline income). Those were correct. The remaining remarks look right to me but were not individually sourced.

## Vietnamese wording

Most lines are short, concrete and readable. Lines likely to stop a non-gamer:

| Location | Line | Problem | Suggestion |
|---|---|---|---|
| structure `run-based` | "Chơi theo lượt chạy, chết làm lại" | "theo lượt" is also the name of turn-based, a different tag | "Mỗi lần chơi là một chuyến mới, thua làm lại" |
| `tile-matching` | Named "Xếp và ghép khối" but called "xếp hình" in `confusedWith` elsewhere | Two names for one genre | Use one name |
| `moba` | "Đi đường → … → phá trụ", "đường lính", "nhà chính" | Game slang, unexplained | Explain each once, using Liên Quân |
| several `prototypeFit` | "viết máy đấu khôn", "máy đối thủ" | Unclear that this means a computer-controlled opponent | "đối thủ do máy điều khiển" |
| `commonSubtypes` | "soulslike", "shop drafter", "inventory battler", "push your luck", "boss rush" | Untranslated; no example | One plain phrase plus one game, or hide them |

## Confirmed fine

- **The extra structure axis is justified.** Run-based, open world, number of players and camera combine with many genres and fit none of the owner's four lists. IGDB storing perspective and mode in separate fields supports this. Only its internal layout needs work (S2, S3).
- Splitting action, simulation and strategy; horror as theme; metroidvania, MMO and battle royale as structure; casual, indie and educational as unscored notes.
- Splitting tile-matching from puzzle, and time management from management. Both go against a source, and the file says so.
- Prototype levels are marked "đoán", and unverified items are listed openly.
- 31 was not chosen as a round number. It will change if M3 or M4 is accepted, which is expected.

---

# Round 3 (final)

Critic pass, 2026-12-24, against the revised `genres.json` (37 genres, 111 signs) and `genres-research.md`. I placed the 44 games from the signs before opening `stressTest` or `critiqueResponse`. This was not fully blind: `genres-research.md` names the two ambiguous and five no-match games, and some sub-type lists name games from the test. Placements are my judgment; facts marked [source] were read on the game's Wikipedia page.

**Verdict.** The large problems are fixed. What remains is wording: six text changes, none of which alters the structure. Two points are real disagreements for the owner.

## Status of round 1 items

| Item | Status | Checked in the file |
|---|---|---|
| M1 examples fail own signs | Closed | All replaced or reworded. No main example clearly fails its signs now |
| M2 pressure test | Mostly closed | Every genre names its difficulty. One uneven result remains: D1 below |
| M3 difference test | Closed for the genres; open for two sub-types | See R3 |
| M4 no-match rule, new candidates | Closed | `noMatch` is clear and tells the owner what happens next |
| S1 real-time tactics | Closed | Own genre, no contradictory sign |
| S2 camera, S3 six questions, S4 theme, S5 narrative | Closed | Tags and pick rules present |
| S6 Breakout | Closed | Recorded, both sides |
| S7 Vietnamese | Closed | Disagreements, rejections, sub-types and axes |
| S8 sports | Closed by a better route | Redefined as contesting a ball |

## The four rejections

| Rejection | My view |
|---|---|
| Sub-types get no signs of their own | Acceptable, but then each sub-type's game must pass its parent's signs. Pinball and Toem do not (R3) |
| Chore games are not a genre | Disagree with the reason given (D1) |
| Creation toys are not a genre | Accept. Nothing in Townscaper or Mario Paint's drawing can be done badly |
| Sports is not an exception | Accept. The new signs describe one shared action |

## Is the rule even, or shaped to fit?

Mostly even: it also removed the maker's own examples and forced a split I had not asked for (word building). Three spots look fitted:

1. "Mất công chờ" was added to the list of difficulties, and idle is the genre that needs it. The same standard is not given to chore games (D1).
2. The loop test says a bad play must give a worse result. Puzzle, adventure and hidden object usually give no worse result; the player is just stuck. They deserve to pass, but the text does not say why (R4).
3. Turn-based versus real time splits the strategy genres, while the rule lists the structure features that do not count and leaves the clock out. The reason is only in `otherAxesNote.clockVi`. Acceptable, but it belongs in the test (R4).

## The six new genres

| Genre | Five tests | Overlap |
|---|---|---|
| Aim and release | Pass | Worms passes every sign of turn-based tactics too; Puzzle Bobble passes every sign of tile-matching too (R2) |
| Typing | Pass | None |
| Hidden object | Pass once R4 is applied | None |
| Word building | Pass | Wordle passes every puzzle sign; the tell-apart line settles it (R2) |
| Photography | Pass; attested by one source | None; sign 3 is too narrow (R3) |
| Real-time tactics | Pass | None with RTS |

Baldur's Gate 3 (rpg and turn-based tactics) and Dark Souls (melee and rpg) also pass two sets. That is normal blending, and "most play time" decides it. That tie-break does not work for Worms, Puzzle Bobble or Wordle, where both genres describe the same action.

## Example games

107 main examples. I checked the replaced ones and the new genres first, then the rest against the signs, from general knowledge unless marked [source].

- Replacements that pass: Enter the Gungeon, Rocket League, Baldur's Gate 3, Pokémon Red/Blue, Detroit, Until Dawn, Cook Serve Delicious!, Coin Master, Battle Chess, Video Checkers.
- New-genre examples pass, including Myth, whose developers say no part of it focuses on resources [source].
- `board` now shows chess, chess and checkers. Correct, but the owner sees nothing resembling a modern board game. Minor.
- Bookworm and Coin Master have blank years; the cited pages say 2003 and 2016 [source]. Minor.

## Stress test, placed blind

Same genre, or same no-match, in **44 of 44**. We differ only on how clear six of them are.

| Game | Maker | Mine | Reason |
|---|---|---|---|
| Getting Over It | clear | ambiguous | Sign 2 needs a jump; the character moves only with a hammer [source] |
| Pinball | clear | ambiguous | Sign 3 needs things to speed up or crowd in; pinball does not |
| Agar.io | clear | ambiguous | Same sign 3 |
| Unpacking | clear | ambiguous | Sign 3: more time and trying does solve it |
| FTL | ambiguous | clear | Passes all three real-time tactics signs, and is listed as that sub-type |
| Loop Hero | ambiguous | clear | Passes all three auto-battler signs |

My totals: 35 clear, 4 ambiguous, 5 no match. The maker's: 37, 2, 5.

### Ten new games

| Game | Lands in | Result |
|---|---|---|
| Suika Game | tile-matching | Clear |
| Fruit Ninja | arcade-reflex | Clear |
| Clash Royale | card, rts secondary | Clear by signs |
| Human: Fall Flat | platformer, puzzle secondary | Clear |
| Crazy Taxi | racing | Clear |
| Puzzle Bobble | tile-matching or aim-release | Ambiguous: both sets pass (R2) |
| Minesweeper | puzzle | Ambiguous: boards are random, but sign 2 says the maker prepares them (R3) |
| Plague Inc. | management or strategy | Ambiguous: upgrades a disease against a cure deadline |
| Disco Elysium | none | **Wrong**: a role-playing game with no traditional combat, resolved by skill checks [source]; rpg sign 3 speaks only of "trận" (R1) |
| Death Stranding | none | No match: carrying cargo over terrain. Acceptable under `noMatch` |

## Undertale and the RPG signs

Yes, the signs are too narrow, and Disco Elysium shows it more clearly than Undertale. Sign 3 says "Cùng một trận … nâng kém thì rất khó dù điều khiển như nhau". It assumes combat, and it asks for a comparison nobody can make from a written idea.

Smallest change, sign 3 only:

> Cách nuôi nhân vật, hoặc cách cư xử đã chọn, quyết định phần lớn cách vượt các trận hay thử thách sau

- Undertale passes: killing raises EXP and LOVE, sparing does not, and that choice changes later encounters and endings [source for EXP, LOVE and endings].
- Disco Elysium passes: skills decide the checks [source].
- Final Fantasy VII, Baldur's Gate 3 and Pokémon still pass.

Checked against games that should stay out:

| Game | Stopped by |
|---|---|
| Detroit, 80 Days, Until Dawn | Sign 1: characters do not grow stronger |
| Slay the Spire, League of Legends | Sign 1: growth does not last beyond a run or match |
| Devil May Cry, Hollow Knight | Sign 3: upgrades help, but skill decides most fights |
| Stardew Valley, The Sims | Sign 3: no series of challenges that growth decides |

XCOM, Fire Emblem and Football Manager pass or nearly pass under both the old and new wording, so the change does not cause that; the tie-break places them elsewhere.

## Can the signs be answered from a one-paragraph idea?

Mostly yes. The great majority name something visible, and `scoringVi` allows "chưa đủ thông tin". Five need play or a "what if" comparison:

| Sign | Answerable wording |
|---|---|
| rpg 3 | As above |
| puzzle 3 | "Chỗ khó là nghĩ ra cách giải, không phải làm nhanh hay khéo tay" |
| management 3 | "Các phần nối với nhau: đổi một chỗ thì chỗ khác bị ảnh hưởng" |
| stealth 3 | "Mục tiêu là lẻn qua, không phải đánh hết lính canh" |
| rhythm 3 | "Người chơi phải nghe nhạc để biết lúc bấm" |

## Defects still open

**R1 (should-fix).** `rpg` sign 3: use the wording above. Then replace Undertale as the `noMatch` "blend" example and update its stress-test row.

**R2 (should-fix).** Add to `scoringVi.mainGenreVi`: "Nếu hai thể loại cùng đạt đủ vì cùng một việc làm, dùng câu phân biệt ở confusedWith để chọn." Then add two tell-apart lines to `aim-release`:
- versus `turn-based-tactics`: "Khó vì chỉnh góc và lực cho trúng là ngắm lực; khó vì chọn chỗ đứng và mục tiêu là chiến thuật."
- versus `tile-matching`: "Bắn để ghép cùng màu cho mảnh biến mất là xếp và ghép khối; bắn trúng mục tiêu là ngắm lực."

**R3 (should-fix).** Signs that exclude games the file itself places there, or an obvious member:
- `platformer` 2: "Người chơi tự điều khiển hướng đi và cú nhảy hoặc động tác leo"
- `arcade-reflex` 3: "Sai một nhịp là thua hoặc mất mạng, hoặc mọi thứ nhanh lên, đông lên, chật lại dần"
- `photography` 3: "Chủ thể di chuyển, hiện ra ngắn, hoặc phải tìm đúng góc mới chụp được"
- `puzzle` 2: "Bài có sẵn hoặc do máy tạo ra, và có ít nhất một cách giải"

**R4 (should-fix).** `inclusionRule`:
- loop test, replace "làm dở thì kết quả trong game tệ hơn" with "làm dở thì kết quả tệ hơn, hoặc chưa làm được thì không đi tiếp được"
- difference test, add "Theo lượt hay thời gian thực chỉ được tính là khác khi chính đồng hồ làm nó khó."

**R5 (minor).** The puzzle, management, stealth and rhythm wordings in the table above.

**R6 (minor).** Years: Bookworm 2003, Coin Master 2016.

## Disagreements for the owner

**D1. Are relaxing chore games (PowerWash Simulator) a genre?**
- Maker: no. Keep spraying and it gets clean, so it cannot be done badly.
- Critic: the reason is uneven. Idle games are accepted because a poor choice only costs time, and a poor nozzle choice costs time too. The game also has a challenge mode with limited water or time [source].
- Effect if left as is: such an idea gets "không khớp trọn", with an explanation and options. Nothing breaks.
- My recommendation: leave it out for now, but give the honest reason: "chưa có thử thách rõ trong chế độ chính".

**D2. Is Undertale an RPG?**
- Maker: no match, RPG is only the nearest, because levelling is not needed to win.
- Critic: yes, after the small wording change in R1. A map that rejects a game nearly everyone calls an RPG will look wrong to the owner's players.
- My recommendation: accept R1. Disco Elysium needs it regardless.
