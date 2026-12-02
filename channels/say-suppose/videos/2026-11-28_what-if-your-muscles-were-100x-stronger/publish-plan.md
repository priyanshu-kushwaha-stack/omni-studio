# Publish plan: What If Your Muscles Were 100x Stronger?

Owner, 2026-12-01: "once above changes are done, lets plan to publish it." Not stressing it further; the 3D film from
the lab (`channels/say-suppose/lab/depth-poc/`) is the cut we publish.

## Where it stands

| Gate | Stage | State |
|---|---|---|
| G1 | proposal (title, thumbnail, five lines) | passed |
| G2 | story_script (script and narration on a first cut) | awaiting the owner |
| G3 | final_edit (picture lock: cut, text, music and mix, Luc) | not started |
| G4 | final_watch (watch at 1x, 1-2 cold viewers) | not started |
| G5 | publish_prep (private upload; public flip by hand) | not started |

The G2 checkpoint lives on the `claude/blissful-noyce-198f07` branch with the v1 2D first cut. The lab film replaces
that cut. Note: CLAUDE.md says Say Suppose has no pipeline work until a pilot clears the owner's bar; publishing this
film is the owner's call, and it goes through every gate the same way.

## Steps

1. **Owner watches the full film** (Luc, new title, new ending). Notes go back to the lab; small fixes only.
2. **Bring the cut into the video folder.** Copy the final render and the Luc voice track into
   `videos/<id>/renders/` and `audio/`, and record in `decision_log.json` that the 3D lab film replaced the v1 2D cut.
   The narrator is Luc (paid, 44.4 credits on 2026-12-01; add it to `cost_log.json`).
3. **1080p render.** The lab renders at 720p. A 1080p full render on the Mac is several hours on the render queue;
   720p uploads fine but looks soft on big screens. Owner picks: render 1080p, or publish 720p.
4. **G2 and G3 together.** Run `omni qc say-suppose <id> story_script` and `final_edit --media <render>` (claims, cast
   claims, clicks, loudness, similarity). The owner then runs `omni approve` for story_script and final_edit.
5. **G4 final watch.** Owner plus 1-2 cold viewers watch at 1x. `omni qc ... final_watch --media <render>`; the
   owner approves final_watch, which signs the media proof publish needs.
6. **Upload packet.** `upload.yaml`: the G1 title and thumbnail (thumbnail at 1280x720 from the approved G1 art),
   description with the Berlin 2004 source, tags, category, language `en`, `made_for_kids: false` (channel default),
   `contains_synthetic_media` answered by the owner (the film is 3D animation with an AI voice), and English captions
   built from the Luc transcript (whisper, corrected to the script).
7. **G5 publish_prep.** `omni qc ... publish_prep` (upload_request plus the rest). The owner approves publish_prep,
   which signs the file and the upload metadata.
8. **Upload, owner's word only.** `omni upload say-suppose <id>` dry run first; then the owner asks for the exact
   upload and `omni upload ... --run --confirm say-suppose/<id>` uploads it **private**. The owner flips it public by
   hand in YouTube Studio when they choose.

Agents never run `omni approve`, never upload without the owner asking for that exact upload, and never make a video
public.

## Music (2026-12-02)

Four ElevenLabs Music cues (`eleven_music_v2_5`, instrumental), take B of each picked by the owner: opening 0:00-0:55,
Gran's burst (ch5), the doors (ch6), ending 6:17-6:52. Placement is `lab/depth-poc/audio/music_cues.json`, mixed by
`audio/music_mix.py` (each cue at -16 LUFS, then -9 dB, ducking 9 dB under the voice; film stays at -16 LUFS). Made on
the owner's **free** ElevenLabs account (5,130 credits, prompts kept in flow `v3SO3UFC5q1ccBtIjvZx`). Free-plan music
is not licensed for commercial use: before a monetised publish, regenerate the four picks on the Creator account
(about 2,600 credits, owner's approval first) and re-run the mix.
