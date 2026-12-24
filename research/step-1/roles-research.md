# Roles: research notes (step 1b)

Date 2026-12-24. Source ids in brackets refer to `roles.json`. This is a proposal to be attacked, not a settled list.

## Method

- Candidates: the owner's 8 roles, plus level design, onboarding, accessibility, legal/originality, producer/decision keeper, QA, audio, game feel, multiple fake players and a lead critic.
- Test for a critic: it catches a defect no other role catches, at a named step, with evidence it can really obtain. Otherwise merge or drop. Anything a program can count or measure becomes an automatic program.
- Makers get a different test: they produce a distinct output, and the split exposes drift.
- Pages were opened with curl or a page-fetch tool. arXiv was unreachable, so papers are cited through the Hugging Face or alphaXiv page that opened. **Papers were read at abstract level only**, except MDA (full text). Vendor and practitioner articles are experience, not controlled evidence.

## Findings

1. **Studios split jobs finely, small teams merge them.** A large studio has separate systems, level, UI, QA, usability and legal jobs [door]. Small-team advice allows one person for game, story and level design, but warns against maker and tester being the same person [combine]. Half-Life was designed by a cross-discipline group with no dedicated designers, corrected by outside players [cabal].
2. **Checklists find likely problems; people confirm them.** Independent evaluation comes first, and it does not replace users [nnhe]. A cognitive walkthrough gives concrete newcomer questions [cw]. MDA pushes designers away from the word "fun" [mda].
3. **Balance is partly countable.** Simulating bare rules exposed imbalances and pointless rewards in The Sims Mobile [sims] and a card prototype [chimera]. Slay the Spire logged real players and still used judgement [sts].
4. **LLM judges are useful and biased.** They can agree well with people on chat answers [judge], but favour their own text [selfpref], lean towards the user's view [syco], and correct themselves poorly without outside feedback [selfcorrect].
5. **More agents is not automatically better.** One strong prompt can match discussion, but discussion won when the prompt had no worked example [singlevs], which is this harness's situation today; debate often fails to beat simple baselines [stopmad]; personas did not help on factual questions [persona]. Roles must therefore differ in inputs, tools and evidence, not in job title.
6. **LLM playtesting is limited.** Results tracked human difficulty in two turn-based games [llmdiff], and a purpose-built agent tested commercial games well [titan]. Playing from raw images in real time went badly for 2024-2025 models [vgb, balrog]. Synthetic users tend to be shallow or too favourable [nnsyn].
7. **Generic output is measured for creative text, not for games.** LLM outputs cluster together [samey, hive]. No study found here measures why AI-made *games* feel generic.

## Reasoning behind the list

Result after critique: 3 makers, 6 critics, 3 automatic programs. The counts fell out of the test.

- **Makers and critics are split** because each owner role both designs and judges. One designer writes everything on paper because those parts share context, which multi-agent setups handle badly [anthma].
- **Balance** becomes a simulation program written by the prototype builder, sharing one rules file with the prototype where possible. The rules critic names the strategies beforehand, recomputes one logged game by hand, and interprets the output.
- **The builder also makes sample screens, images and sounds**, so the screen critic and the owner have something to look at.
- **A profile writer** produces genre profiles and knowledge rules, separate from the designer so criteria are not bent towards the current idea. The originality critic checks its sources (`knowledgeMatrix`).
- **UI and visuals/audio merge**: same screenshots, overlapping question (is the important thing visible?).
- **Newcomer stays separate** because its value is what it has *not* seen. It gets only the prototype in a browser, and each critique round uses a new one.
- **Anti-slop narrows to originality**, whose unique evidence is outside comparison. Extra features go to the rules critic; promises missing from the build go to the feasibility critic. Slop prevention belongs to the whole process.
- **Not added as roles:** level design, onboarding, accessibility, legal and audio are checklists. Decision keeping is a log that checks form only and shows related past decisions. The main session flags possible repeats and runs the sequence.

## Evidence against this proposal

- **A single critic with one good checklist might do as well.** [singlevs], [stopmad] and Anthropic's own grading experience [anthma] point that way. This is the strongest objection. Step 3 should include that comparison if affordable.
- **Debate does help in some studies** [debate, persuade], so the anti-debate evidence is mixed. Those tasks had right answers; design mostly does not.
- **The no-worked-example exception in [singlevs]** cuts the other way: it favours several critics until the harness has examples.
- **Same-family critics share blind spots.** `selfpref` does not test a fresh context of the same model, so how much a fresh critic reduces bias is unverified. Mixed model families helped [jury, stopmad], but the first version uses Claude Code only. A fresh context cannot remove shared taste.
- **Merging may hide defects.** Studios keep level, UI, art and audio apart [door], and one source blames the level designer first for repetition and difficulty spikes [rolesmin]. A level-driven idea may need that role back.
- **The newcomer may report its own clumsiness** as game faults, or miss confusion a person would feel.
- **Simulation sees only pre-written strategies.** Slay the Spire used real players and Chimera used trained agents, so neither shows that hand-written strategies are enough; [sims] is the closest support. It suits action and exploration games poorly.
- **The three-round cap is the owner's number.** [uifeedback] shows declining usefulness over iterations, not that three is right.
- **The "no invented defects" rule has no source**; it is reasoning.

## How to test the list

Plant known defects in a prototype, also run a clean copy, and record which role catches what and what it wrongly flags. Drop any critic with no unique catch. Until then the list is a hypothesis.

## Changes after the round 1 critique

Every item is answered in `critiqueResponse`. All were accepted except two:

- **F6, in part.** The rules critic now proposes a cause before the designer revises, but the newcomer does not. Telling it what bored the owner would prime it, which contradicts F3. It replays blind and its log feeds the rules critic.
- **Minor 5.** `keyFinding` stays in English because it is for agents and source checkers. Translate only the notes that reach the owner's page.

F2 was accepted with a limit: on sample screens the newcomer checks only movement between screens and button labels, since there is no game to play yet. `ownerQuestionCoverage` maps each owner question to the roles that ask it.

## Not opened

Desurvire's HEP/PLAY papers, Pinelle et al. 2008, gameaccessibilityguidelines.com, and the PC Gamer and GamesRadar articles. None is used as evidence. The rest is in `unverified` in `roles.json`.
