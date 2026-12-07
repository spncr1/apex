# Anatomy subdivision mapping review

**The local app now previews these subdivision labels and exercise filters without a database change. A matching migration is prepared with 26 labels and 169 links across 66 exercises; it has not been run against a database. No exercise rows, session history, or live data have been changed.**

This uses the checked-in Notion exercise export (71 imported exercises across eight groups, excluding Home Exercises). It may be older than the live catalog. The existing primary muscle-group classification stays intact. Candidate links are deliberately broad where compound movement is involved; a name alone does not establish the exact variation or degree of activation. “—” means no safe subdivision assignment from the available description.

## Mapping rules and remaining checks

- Apply the agreed inclusive rule: an exercise can appear under every subdivision it works, including secondary contributors. These are candidate links; uncertain involvement is flagged for review rather than treated as fact. The current data model does not rank activation.
- For an exercise linked to another group, choose that group’s specific subdivision if the exercise should appear when hovering the figure. A whole-group link alone does not appear in the current subdivision filter.
- The local migration matches an exercise by name only if that name is unique within its owner’s catalog, so moving an exercise to another primary group does not lose its links. Renamed, missing, or duplicate names are skipped. Check the current catalog before applying it; the export may be older.

## Candidate links by current primary group

### Abs (8)

| Exercise                       | Candidate subdivision links | What to check                                              |
| ------------------------------ | --------------------------- | ---------------------------------------------------------- |
| Ab Rope Crunch                 | Abs                         | Confirm rope crunch movement                               |
| Hanging Knee Raises/Leg Raises | Abs; Legs / Hip flexors     | Name combines two variations; check movement               |
| Leg Raises                     | Abs; Legs / Hip flexors     | Check hanging versus lying setup                           |
| Lying Leg Raises               | Abs; Legs / Hip flexors     | Check form and range                                       |
| Decline Sit-Ups                | Abs; Legs / Hip flexors     | Check form                                                 |
| L-Sit                          | Abs; Legs / Hip flexors     | Check hold and support setup                               |
| Cable Woodchoppers             | Obliques                    | Check cable direction                                      |
| Kettlebell Walks               | —                           | Loaded carry; confirm what region you want it listed under |

### Biceps (6)

| Exercise                  | Candidate subdivision links                     | What to check                              |
| ------------------------- | ----------------------------------------------- | ------------------------------------------ |
| Cable Curls (unilateral)  | Biceps long head; Biceps short head; Brachialis | Confirm setup and which heads are involved |
| Hammer Curls              | Brachialis; Biceps long head; Biceps short head | Confirm forearm classification and grip    |
| Preacher Curl (bilateral) | Biceps long head; Biceps short head; Brachialis | Confirm setup and which heads are involved |
| Incline Curls             | Biceps long head; Biceps short head; Brachialis | Confirm bench angle and grip               |
| Preacher Hammer Curls     | Brachialis; Biceps long head; Biceps short head | Confirm grip and forearm classification    |
| Bench Curls (unilateral)  | Biceps long head; Biceps short head; Brachialis | Ambiguous bench position                   |

### Forearms (4)

| Exercise                      | Candidate subdivision links | What to check                                                                    |
| ----------------------------- | --------------------------- | -------------------------------------------------------------------------------- |
| Reverse Curls                 | —                           | Brachioradialis may need its own visible region; do not call it a wrist extensor |
| Wrist Curls                   | Forearm flexors             | Confirm palm-up flexion                                                          |
| Single-arm Reverse Wrist Curl | Forearm extensors           | Confirm wrist-extension movement                                                 |
| Wrist Extensions              | Forearm extensors           | Confirm movement                                                                 |

### Triceps (5)

| Exercise                       | Candidate subdivision links                                  | What to check                                     |
| ------------------------------ | ------------------------------------------------------------ | ------------------------------------------------- |
| Tricep Extensions (unilateral) | Triceps long head; Triceps lateral head; Triceps medial head | Confirm arm position and which heads are involved |
| Tricep Extensions              | Triceps long head; Triceps lateral head; Triceps medial head | Confirm arm position and which heads are involved |
| Overhead Extensions            | Triceps long head; Triceps lateral head; Triceps medial head | Confirm overhead setup                            |
| Katana Extensions              | Triceps long head; Triceps lateral head; Triceps medial head | Confirm cable path                                |
| Cable Dual Tricep Pushdown     | Triceps long head; Triceps lateral head; Triceps medial head | Confirm pushdown setup                            |

### Legs (17)

| Exercise                        | Candidate subdivision links                       | What to check                                                 |
| ------------------------------- | ------------------------------------------------- | ------------------------------------------------------------- |
| Single Leg RDLs                 | Hamstrings; Glutes; Back / Spinal erectors        | Check technique and which regions are actually involved       |
| Hip Thrusts                     | Glutes; Hamstrings                                | Check whether hamstrings belong                               |
| Back Extensions                 | Back / Spinal erectors; Glutes; Hamstrings        | Check machine and movement                                    |
| Trap Bar Deadlifts              | Quads; Glutes; Hamstrings; Back / Spinal erectors | Stance and technique change emphasis                          |
| Calf Raises (machine)           | Calves                                            | Check knee position; gastroc versus soleus cannot be inferred |
| Barbell Squats                  | Quads; Glutes; Adductors                          | Depth and stance change emphasis                              |
| RDLs                            | Hamstrings; Glutes; Back / Spinal erectors        | Check technique and which regions are actually involved       |
| Leg Extensions (hamstring curl) | —                                                 | Name conflicts: leg extension or hamstring curl?              |
| Leg Press                       | Quads; Glutes; Adductors                          | Foot placement and range change emphasis                      |
| Seated Hamstring Curls          | Hamstrings                                        | Confirm movement                                              |
| Single Leg Calf Raises          | Calves                                            | Check knee position                                           |
| ATG Split Squats                | Quads; Glutes; Adductors                          | Check movement and range                                      |
| Hack Squats                     | Quads; Glutes                                     | Check machine and stance                                      |
| Seated Calf Raises              | Calves                                            | Soleus likely relevant; Legs artwork uses one Calves label    |
| Leg Extensions (unilateral)     | Quads                                             | Confirm movement                                              |
| Hip Abductions                  | —                                                 | Glute medius needs a matching visible Legs region             |
| Leg Extensions (bilateral)      | Quads                                             | Confirm movement                                              |

### Back (16)

| Exercise                        | Candidate subdivision links | What to check                                  |
| ------------------------------- | --------------------------- | ---------------------------------------------- |
| Assisted Pull-Ups               | Lats; Traps; Biceps / heads | Grip and assistance change contribution        |
| Lat Pulldowns                   | Lats; Traps; Biceps / heads | Check grip and cable path                      |
| Pull-Ups                        | Lats; Traps; Biceps / heads | Check grip                                     |
| Neutral-Grip Pull-Ups           | Lats; Traps; Biceps / heads | Check movement                                 |
| Cable Rows (neutral grip)       | Lats; Traps; Biceps / heads | Check elbow path                               |
| Cable Rows (wide grip)          | Lats; Traps; Rear delt      | Check elbow path                               |
| Dumbbell Shrugs                 | Traps                       | Confirm movement                               |
| Modified Lat Prayer/Pullover    | Lats                        | Name combines variations; check movement       |
| Cross-body Lat-Pull Around      | Lats                        | Confirm cable path                             |
| Lumbar Cable Row (unilateral)   | Lats; Traps                 | Lumbar in name does not prove erector training |
| Low Row Machine                 | Lats; Traps; Biceps / heads | Check handle and elbow path                    |
| Cable Lat-Pulldown (unilateral) | Lats; Biceps / heads        | Check grip and path                            |
| Neutral-grip Pulldowns          | Lats; Biceps / heads        | Check movement                                 |
| Low Row Machine (unilateral)    | Lats; Traps; Biceps / heads | Check handle and elbow path                    |
| Orbital Row                     | Lats; Traps; Biceps / heads | Machine path unclear                           |
| Unilateral Pulldown             | Lats; Biceps / heads        | Check grip and path                            |

### Chest (6)

| Exercise                     | Candidate subdivision links              | What to check                                                               |
| ---------------------------- | ---------------------------------------- | --------------------------------------------------------------------------- |
| Dips                         | Lower chest; Triceps / heads             | User-requested cross-group example; confirm dip style and triceps-head rule |
| Pec Deck Flys                | Mid chest                                | Confirm machine setup; region may extend beyond mid chest                   |
| Dumbbell Chest Press         | Mid chest; Front delt; Triceps / heads   | Confirm flat bench and cross-group scope                                    |
| Machine Chest Press          | Mid chest; Front delt; Triceps / heads   | Machine angle and grip unclear                                              |
| Incline Dumbbell Chest Press | Upper chest; Front delt; Triceps / heads | Confirm bench angle                                                         |
| Cable Fly                    | —                                        | Cable direction needed: low-to-high, level, or high-to-low                  |

### Shoulders (9)

| Exercise                | Candidate subdivision links            | What to check                         |
| ----------------------- | -------------------------------------- | ------------------------------------- |
| Dumbbell Lateral Raises | Side delt                              | Confirm movement                      |
| Cable Front Raises      | Front delt                             | Confirm movement                      |
| Cable Lateral Raises    | Side delt                              | Confirm movement                      |
| Machine Shoulder Press  | Front delt; Side delt; Triceps / heads | Machine path and cross-group scope    |
| Face Pulls              | Rear delt; Back / Traps                | Check cable height and elbow path     |
| Dumbbell Shoulder Press | Front delt; Side delt; Triceps / heads | Confirm press variation               |
| Reverse Deck Flys       | Rear delt; Back / Traps                | Confirm machine and cross-group scope |
| Lateral Raises Machine  | Side delt                              | Confirm movement                      |
| Reverse Cable Fly       | Rear delt; Back / Traps                | Confirm cable path                    |

## Figure and data coverage audit

All 27 referenced figure paths for these eight groups exist in the local anatomy asset. A path becomes a working subdivision control only when that user-owned group has a matching subdivision row. The new local mapping migration seeds the missing labels for these groups and assigns the reviewed links. It is not applied yet.

| Existing group | Figure paths | Rule entries | New labels in local mapping migration |
| -------------- | -----------: | -----------: | ------------------------------------- |
| Abs            |            2 |            2 | Abs, Obliques                         |
| Biceps         |            3 |            3 | Long head, short head, brachialis     |
| Forearms       |            2 |            2 | Flexors, extensors                    |
| Triceps        |            3 |            3 | Long, lateral, medial heads           |
| Legs           |            8 |            7 | Seven labels                          |
| Back           |            3 |            3 | Lats, traps, spinal erectors          |
| Chest          |            3 |            3 | Upper, mid, lower                     |
| Shoulders      |            3 |            4 | Front, side, rear delts               |

**Remaining gap:** the migration has not been applied, and the current database catalog was not visible from this checkout. Existing owner-created labels are reused by name where possible. Renamed and newer exercises need a later review.

**Artwork mismatch:** Reverse Curls may need brachioradialis rather than the available wrist-extensor region; Hip Abductions may need a glute-medius region in the Legs view. Do not force these onto a visually misleading shape.

## Sources and limits

- [ACE exercise library](https://www.acefitness.org/resources/everyone/exercise-library/) provides broad body-part and exercise descriptions, not a complete head-by-head map for these custom names.
- [ACE hamstring/RDL research summary](https://www.acefitness.org/resources/pros/expert-articles/9015/the-hamstrings-blueprint-evidence-based-exercises-for-better-function/) supports reviewing RDL variants for hamstring involvement.
- [Bench-angle activation study](https://pubmed.ncbi.nlm.nih.gov/34644424/) supports angle-dependent chest-region emphasis; it does not prove the setup of the user’s unspecified cable fly or machines.
- [Dip-variation muscle-activity study](https://pubmed.ncbi.nlm.nih.gov/36293792/) shows that dip style matters; the user explicitly requested Dips under lower chest and triceps.
- [ACE shoulder activation summary](https://www.acefitness.org/resources/pros/expert-articles/9074/smart-shoulder-solutions-an-evidence-based-approach-to-training-the-deltoids/) informs front/side/rear-delt candidates.

Before applying the migration, check the current catalog for exercises added or renamed since this export. The five ambiguous entries remain unmapped and need their movement details confirmed. Existing histories and primary groups remain intact.
