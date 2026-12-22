# Learn C · From printf to CUDA

Run these four steps from the course folder to recreate the square video. The course files in public, the existing Node dependencies and Chrome are used for both captures. The scripts use temporary browser profiles and leave the course edition and learner data alone.

1. Run `node reel/render.mjs` to render 420 frames of the course hardware. Use `--preview` to check camera angles quickly.
2. Run `node reel/capture.mjs` to record the challenge, the compiler check and the completion dialog.
3. Run `python reel/music.py` to synthesize the 120 BPM soundtrack using the course chime.
4. Run `python reel/edit.py` and then `python reel/check.py` to export and verify the movie and cover.

Python dependencies include Pillow, NumPy, SciPy and imageio-ffmpeg. Typography uses Georgia, Consolas and Segoe UI on Windows. For visual checks, `python reel/edit.py --preview` writes sample frames after the first two steps. The browser records the authentic exercise at a size adjusted for the square crop. Project footage uses the course renderer with custom camera positioning. The temperature and RPM come from the fan model with accelerated thermal time and slow-motion rotation.
