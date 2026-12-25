# building-game

Read `BRIEF.md` first. Section 1 (the owner's main prompt) wins over the rest of the brief.

- Section 5 lists decisions that are still open. Do not settle one silently: recommend, then ask.
- The owner is not a game designer: explain a design term in one plain sentence, with a real game as the example.
- The project is a library of worlds: `worlds/<name>/` is one group (3D maps plus its game), `worlds/kit/` holds the shared 3D objects. Put a new object in the kit, and in `worlds/kit/objects.js` so it can be seen alone.
- Independent project: do not import code, data or conventions from other repos.
- API keys stay in `.env`, never in git.
