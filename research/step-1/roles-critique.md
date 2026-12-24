# Critique of the role proposal (step 1b)

Date 2026-12-24. Critic did not take part in making `roles.json` or `roles-research.md`. JSON paths refer to `roles.json`. "Owner" quotes are from BRIEF.md section 1.

**Verdict:** the direction holds (makers split from critics, counting done by programs, newcomer kept blind). Four must-fix gaps: one owner question lost, visual and sound work with no maker, simulation scripts nobody checks, and revised builds not checked against the rules.

## 1. Sources

All 42 cited URLs were downloaded and read against `keyFinding` (abstract or project page for the papers, relevant passages for the articles). Paper full texts were not read, except that MDA's PDF was searched for its claims.

- Opened: 42 of 42. `keyFinding` matches the page: 41. Materially incomplete: 1 (`singlevs`).
- No invented source, number or quote found. The `ink` caveat is correct: the "human versions rated higher" claim is in alphaXiv's overview, not the abstract.

The problems are in how some findings are *applied*:

| Id | Where | Problem | Severity |
|---|---|---|---|
| S1 | `sources.singlevs`; protocol rules 2 and 13; research notes finding 5 | The abstract adds that multi-agent discussion *does* beat a single agent when the prompt has no demonstration. This is omitted. The harness has no worked examples yet, so the omitted case may be the one that applies. Fix: add the condition to the finding and to "Evidence against". | should-fix |
| S2 | Protocol rule 1 | Says a fresh critic "chỉ giảm chứ không hết" the self-favouring. `selfpref` ties the bias to a model recognising its own text; its abstract does not test a fresh context of the same model. That it reduces the bias at all is an inference. Fix: "chưa kiểm: có giảm được bao nhiêu". | should-fix |
| S3 | `kiem-may.sourceIds` = `titan` | TITAN is an LLM agent; this item is described as "không phải AI". The source does not support it. Fix: drop it, or cite it under `nguoi-choi-moi`. | minor |
| S4 | `ownerRolesReview[1]`, `chay-thu-nhieu-van`: `sts`, `chimera` | Slay the Spire used data from real players; Chimera used *trained* agents. Neither shows that a few hand-written strategies find a dominant one. `sims` is the closest support. Fix: say so in `cannotJudgeVi`. | minor |
| S5 | `cham-cot-chuyen.sourceIds` = `mda`, `door` | Neither discusses story contradicting play. The check comes from the owner's prompt and is sound; it needs no borrowed citation. Fix: mark as the owner's requirement. | minor |

## 2. Coverage of the owner's questions

| Owner's question | Covered by | Status |
|---|---|---|
| 1a Is the loop clear? | `cham-luat-choi` (missing goal, nothing changes) | covered |
| 1b Choices worth thinking about? | `cham-luat-choi` | covered |
| 1c Why keep playing? | only `nguoi-thiet-ke.checksVi[0]`, a maker | **lost** (M1) |
| 2a Difficulty | `chay-thu-nhieu-van`, `cham-luat-choi` | covered, except games the simulation does not suit |
| 2b Rewards | only `chay-thu-nhieu-van` | **weak** (F1) |
| 2c Dominant strategy | `chay-thu-nhieu-van`, `cham-luat-choi` | covered |
| 3a Motive, 3b conflict, 3c fits play | `cham-cot-chuyen` | covered |
| 3d Cliched story | `soi-trung-lap.catchesVi`, but none of its `checksVi` asks it | **weak** (F1) |
| 4a Newcomer knows what to do | `nguoi-choi-moi` | covered in builds, not at the UI design step (F2) |
| 4b Readable during play, 4c feedback | `cham-man-hinh`, `kiem-may` | covered |
| 5a One consistent style | `cham-man-hinh` (visual only) | sound openly left to the owner |
| 5b Important thing stands out | `cham-man-hinh` | covered |
| 6 Feasible, what to cut, hardest part | `cham-lam-duoc` | covered |
| 7 Newcomer walkthrough | `nguoi-choi-moi` | covered |
| 8a Copied formula, 8b similar games | `soi-trung-lap` | covered |
| 8c Extra features | `cham-luat-choi` | covered |
| 8d Sounds good, cannot be played | `cham-lam-duoc` | covered |

## 3. Must-fix

**M1. No critic asks "vì sao muốn chơi tiếp".**
- Where: `proposedRoles[cham-luat-choi].checksVi`; the question appears only in the maker's list.
- Effect: a loop can have a goal and real choices and still give no reason for another round. That is the owner's core complaint ("nhiều tính năng mà chơi chán"), and it would first surface when the owner is bored.
- Evidence: table row 1c.
- Fix: add "Sau một lượt, điều gì khiến người chơi muốn chơi lượt nữa? Chỉ ra luật tạo ra điều đó." Report signs only, never "vui".

**M2. Visual, UI and sound work has no real maker.**
- Where: `nguoi-thiet-ke.oneLineVi` ("phần trên giấy"; sound not mentioned) against `stepMatrix[7]` ("Chấm màn hình cần ảnh mẫu, không chấm lời tả"), whose only maker is `nguoi-thiet-ke`. `cham-man-hinh.evidenceVi` needs screenshots and before/after pairs.
- Effect: at that step the screen critic has nothing it is allowed to judge, so it is skipped or judges prose. The owner also gets no picture to choose from ("đưa thứ xem hoặc chơi được để so"). Sound, part of output 6, belongs to no maker.
- Fix: add `nguoi-dung` as second maker at `stepMatrix[7]`, producing clickable sample screens and sample images; add "âm thanh" to the designer's output. No new role is needed.

**M3. Nobody independent checks the simulation, and its author is unclear.**
- Where: `chay-thu-nhieu-van`; `nguoi-dung.checksVi[2]` has the builder check that the script uses the right rules. At `stepMatrix[3]` the script runs, but the only maker is the paper designer.
- Effect: a wrong rule or weak strategies give a clean-looking table that hides a dominant strategy. The owner cannot spot it, and `cham-luat-choi` treats the table as evidence.
- Evidence: the owner requires a checker who did not take part in making; the script's own `cannotJudgeVi` admits it knows only pre-written strategies.
- Fix: name `nguoi-dung` as author at both steps; have the prototype and simulation share one rules file; have `cham-luat-choi` name the strategies to try and replay one logged game by hand against the written rules.

**M4. A revised build is not checked against the design.**
- Where: `stepMatrix[6]` "Sửa hoặc bỏ" lists `cham-luat-choi` and `nguoi-choi-moi`, not `cham-lam-duoc`.
- Effect: "Người dựng âm thầm đổi luật" is caught only by `cham-lam-duoc`, and rules change most at this step. The owner may reject an idea because of a build that never contained the agreed fix.
- Fix: call `cham-lam-duoc` whenever the build changed, limited to the changed rules.

## 4. Should-fix

**F1. Two moved duties lost their question.** `cham-luat-choi.checksVi` has nothing on rewards, though the simulation is declared unsuitable for reflex or exploration games; `soi-trung-lap.checksVi` has nothing on story. Effect: pointless rewards and stock plots pass unasked. Fix: add "Phần thưởng này làm người chơi đổi quyết định nào?" and "Cốt chuyện này giống truyện hay game nào, ở chi tiết nào?".

**F2. No one checks movement between screens.** Output 5 includes "luồng đi giữa các màn". `cham-man-hinh` judges single images and click pairs; `nguoi-choi-moi` is absent from `stepMatrix[7]`. Effect: dead ends and missing back or retry paths surface only after the fuller build. Fix: add a screen-flow question to `cham-man-hinh`, and call `nguoi-choi-moi` on the clickable samples from M2.

**F3. The newcomer rule conflicts with the protocol.** Protocol rule 1 gives critics "sản phẩm, lý do và nguồn"; the newcomer may see only the prototype. Rule 9 sends later rounds back to open defects, but a second look is no longer a first look. "AI mới" is stated only for `stepMatrix[6]`. Effect: a primed newcomer reports that a confusing start is clear. Fix: write the exception into rule 1, require a fresh newcomer each round, and deny it access to the source code and design files.

**F4. The decision log is credited with judgement a program does not have.** `so-ket-luan` is "không phải AI" yet catches reopening a settled matter "mà không có bằng chứng mới" and any role concluding "game vui". A program can check fields, round count and listed words, not whether two arguments are the same or whether evidence is new. Effect: settled disputes return, which the owner forbade. Fix: the program checks form and shows related past decisions; the main session flags a possible repeat, with the old decision quoted.

**F5. Originality is not checked on the final build.** `stepMatrix[8]` omits `soi-trung-lap`, though final names, art and text first appear together there. Effect: copied-looking content added during building reaches the library. Fix: call it when names, art, story or rules changed after `stepMatrix[7]`.

**F6. No role is assigned to find the cause when the owner says "chán".** The owner wants the harness to find the cause itself. `stepMatrix[6]` gives the revision to the original designer, with critics only afterwards. Effect: the designer may defend the idea and polish the wrong part. Fix: `cham-luat-choi` and a fresh `nguoi-choi-moi` each propose a cause with evidence before the designer revises.

**F7. Genre profiles and knowledge rules have no maker/critic pairing.** `soi-trung-lap` claims to catch bad genre-profile sources, but `stepMatrix` covers only the per-idea process. Writing three profiles is the owner's next step. Effect: unsupported profiles would skew every later match score. Fix: add a short second table: profile writer, separate source checker, owner approval.

**F8. "Kịch bản tự chạy" is ambiguous.** In everyday Vietnamese "kịch bản" is a screenplay, and this list also has a story role. Affects `selectionTest`, three `kind` values and several descriptions. Fix: "chương trình tự chạy", already used in two `oneLineVi` texts.

## 5. Minor

- `cham-lam-duoc.evidenceVi[2]`: if the critic builds the hardest-part test, it becomes a maker. Say `nguoi-dung` builds it.
- `stepMatrix[2]`: feasibility comes from genre profiles, but only three will exist at first. Call `cham-lam-duoc` when the profile is missing.
- `kiem-may` and `nguoi-choi-moi` need a way to drive a browser. If that means installing something, the owner must be asked first; list it in `unverified`.
- `soi-trung-lap.evidenceVi[2]`: say who produces the no-harness version; the critic should not.
- `sources[].keyFinding` is in English. Translate any that appear on the owner's HTML page.
- "Vòng" means both the game loop and a debate round. Use "lượt góp ý" for the latter.
- "Vòng chơi chính" is never explained with a famous game, as the owner asked for specialist terms.

## 6. Checked and fine

- Splitting makers from critics, and one designer for all paper work.
- Merging UI and visuals: same evidence, and all three visual/UI questions survive. Sound taste is openly left to the owner.
- Overlap is low. The newcomer, screen critic and `kiem-may` all touch click feedback, but from different evidence (confusion, visible change, registered input).
- No role looks unnecessary on paper. Whether six critics beat one good checklist is untested, and the proposal says so.
- No critics at "Ý tưởng", "Tôi chơi thử" and "Lưu": reasonable. Claims of difference from other games are checked at the next step.
- No role may conclude "game vui"; `cannotJudgeVi` is specific for every role.
- The Vietnamese is otherwise plain, and the worked examples make each role understandable without game-design knowledge.

## Round 3 (final)

Checked against the revised `roles.json` and `roles-research.md` themselves, not against `critiqueResponse`. Sections 1-6 above describe the first version. This file has no Round 2 section. Sources were not reopened; every `sourceIds` entry still points to a listed source.

**Verdict:** all four must-fix items are closed. No must-fix remains. Two new should-fix items, both side effects of changes this critique asked for.

### Status of each item

| Item | Status | Seen in the file |
|---|---|---|
| S1 | closed | exception in the `singlevs` finding, the role-calling rule and the notes (wording: N5) |
| S2 | closed | "Chưa kiểm" in protocol rule 1 and in `unverified` |
| S3, S4, S5 | closed | `titan` moved; limits stated in `chay-thu-nhieu-van.cannotJudgeVi`; `cham-cot-chuyen.sourceIds` empty and explained |
| M1 | closed | `cham-luat-choi.checksVi[2]` |
| M2 | closed | `nguoi-dung` is a maker at `stepMatrix[7]` and makes sample screens, images and sounds; the designer has sound direction |
| M3 | closed | builder named at `stepMatrix[3]`; shared rules file; strategies written before results; one game recomputed by hand |
| M4 | closed | `cham-lam-duoc` in `stepMatrix[6]`, limited to changed rules |
| F1, F2, F3, F4, F7, F8 | closed | questions, step table, newcomer exception, log limits, `knowledgeMatrix`; "kịch bản" no longer appears |
| F5 | closed | `soi-trung-lap` in `stepMatrix[8]` (side effect: N1) |
| F6 | closed | cause-before-fix rule added; partial rejection accepted (side effects: N2, N3) |
| Minor 1-4, 6, 7 | closed | all present |
| Minor 5 | closed | rejection accepted |

### The two rejections

- **F6, newcomer does not propose a cause: the maker is right.** The original suggestion contradicted F3. A newcomer told what bored the owner is no longer blind. A blind replay with its log passed on is better.
- **Minor 5, `keyFinding` stays in English: acceptable.** The maker commits to translating any note shown on the owner's page, which was the concern.

### `ownerQuestionCoverage`

All 23 owner questions are listed, and each appears in the `checksVi` of at least one named role. Two entries claim slightly too much:

- "Độ khó" also names `chay-thu-nhieu-van`, but difficulty jumps are only in its `catchesVi`. `cham-luat-choi.checksVi[4]` does ask it, so nothing is lost. Minor.
- "Phong cách thống nhất (cả hình và tiếng)" is asked, but the sound half conflicts with other text (N4).

### Is the profile writer needed?

Not strictly: F7 asked for a maker/critic pairing, and the designer in a separate session could do it. Keeping it is reasonable. It has its own output, is never called while an idea is being processed, and keeps genre criteria from bending towards the current idea. That reason is the maker's own; `combine` does not support it, so drop the citation (minor).

### New defects

**N1. "Bản thử đầy đủ hơn" can call every critic. Should-fix.**
- Where: `stepMatrix[8].critics` lists all six critics. Only the prose in `whyVi` says three are conditional.
- The owner's rule: "Mỗi bước chỉ gọi vai cần cho bước đó, không gọi cả 8 cùng lúc." The intent is respected (three by default); the data does not enforce it. `so-ket-luan` is meant to catch roles that do not belong to a step, but from this list it would pass all six.
- The triggers are loose. A fuller build nearly always changes some image, and "cần kiểm bảng chạy thử" applies whenever the simulation runs.
- Effect: slower, costlier rounds and more comments for the owner to read.
- Fix: a separate `conditionalCritics` field with one trigger each, here and at `stepMatrix[2]`, `[4]`, `[6]` and `[7]`. Trigger only on names, art, story or rules not already checked, and rerun the simulation only when rules or numbers changed.

**N2. The rules critic can end up judging its own diagnosis. Should-fix.**
- Where: the "chán/rối" protocol rule with `stepMatrix[6]`. `cham-luat-choi` proposes the cause, the designer fixes it, then the same role checks the fix.
- Effect: a wrong diagnosis is likely to be approved, and the owner replays a game that is still boring. The owner requires a checker who took no part in the making.
- Fix: a fresh `cham-luat-choi` checks the fix. It receives the owner's words and the new build, not the earlier diagnosis.

**N3. The order of the diagnosis is unclear. Minor.** The rule names the rules critic first and the newcomer second, while `critiqueResponse` says the critic uses the newcomer's log. The rule that critics do not read each other also seems to forbid that. Fix: newcomer first, then the rules critic, and state the exception.

**N4. Sound direction is judged from prose. Minor.** `cham-man-hinh.checksVi[5]` judges the sound direction "ghi trên giấy", while `stepMatrix[7]` says this role does not judge descriptions. Its `evidenceVi` lists nothing for sound. Fix: call it a consistency check between two written directions, and leave the actual sounds to the owner.

**N5. The `singlevs` exception is stretched. Minor.** The study compared agents *discussing* reasoning tasks. The critics here work separately, so it does not show that several critics are better until examples exist. Fix: say "trong bài suy luận, khi các AI thảo luận với nhau".

### For the owner

No disagreement remains on the original items. The maker has not answered N1-N5, because this is the last round. N2-N5 are small text fixes. N1 is the only one with a choice in it:

- **Current file:** list all six critics at the fuller build, with a note that three are called only when something changed. Simple, and nothing is missed.
- **Critic:** list three as always called and three as "only if", each with a condition the program can check. Fewer AI calls and fewer comments; a badly written condition could skip a needed check.
- **Critic's recommendation:** the second, because it follows the owner's rule without relying on someone reading the note.
