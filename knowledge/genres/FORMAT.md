# Genre profile format

One JSON file per genre: `<genre id>.json`. Text ending in `Vi` is plain Vietnamese for an owner who knows nothing about game design.
A claim is `{"textVi": "...", "sourceIds": ["..."], "status": "có nguồn" | "chưa kiểm"}`. "có nguồn" means the page was opened and says it.

- `id`, `nameVi`, `nameEn`, `summaryVi`
- `feelings`: [claim]
- `coreLoop`: `{stepsVi: [], claims: [claim]}`
- `mustHaveSigns`: [{signVi, howToCheckVi, points, whyPointsVi}] (same signs as research/step-1/genres.json)
- `commonSigns`: [{signVi, points, whyPointsVi, sourceIds, status}]
- `confusedWith`: [{id, howToTellVi}]
- `goodExamples`: [{title, year, url, whatItDoesVi, whyItWorked: [claim]}] (3 or more)
- `failedExamples`: [{title, year, url, whatHappenedVi, lessonVi, sourceIds}] (empty with `noFailedReasonVi` when no reliable source exists)
- `ui`: [claim], `storytelling`: [claim], `controls`: [claim]
- `difficultyForAiUser`: `{levelVi, easyPartsVi: [], hardPartsVi: [], status: "đoán"}`
- `commonMistakes`: [{mistakeVi, effectOnPlayerVi, howToSpotVi, sourceIds, status}]
- `aiSlopVersion`: `{descriptionVi, tellsVi: [], insteadVi: [], status}`
- `firstPrototype`: `{buildVi: [], leaveOutVi: [], questionToAnswerVi}`
- `sources`: [{id, title, url, accessed, whatItSaysVi}], `unverified`: []

Point totals may differ between profiles. A match score is always earned / possible, never raw points.
