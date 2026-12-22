# Learn C course guide

## Windows desktop app

Double-click **Learn C.exe**. Keep just that file if you want to move the app to another folder. Lessons, Hardware 3D, the compiler, audio and four lab archives are included. This x64 build uses the Microsoft Edge WebView2 Runtime and .NET Framework installed on this PC. It opens its own window and runs offline without Node.js. The executable is unsigned.

The app keeps saves in your Windows account under %LOCALAPPDATA%\LearnC\Profile and unpacks its bundled files under %LOCALAPPDATA%\LearnC\Course. Moving the executable on this PC keeps your saves intact. Copying it to another PC leaves your progress here.

**Bring your browser progress over once**

1. In your original browser tab, choose **Saved → Export save**.
2. In **Learn C.exe**, choose **Saved → Restore backup**, select the downloaded JSON and confirm. This replaces any desktop progress. Your browser copy stays intact.
3. Continue in the desktop app. The two copies save independently. Use the same steps in reverse to move back to the browser. Set the chime separately in each copy.

## Browser edition

Double-click **Start Course.cmd** on Windows with Node.js installed. Keep the minimized terminal running while you study. Open http://127.0.0.1:4377 in your usual browser. Closing the terminal stops the local server. The packaged edition includes the compiler, code editor, fonts and labs. No sign-in or internet connection is needed for lessons.

## Hardware 3D

Open **Hardware** in the top navigation. **Lesson labs** starts with the lesson you were reading. The picker lists 325 experiments in course order, followed by the 101 chapter demonstrations. **This lesson** restores the matching experiment. **Return** takes you back to where you were reading. You can choose **Explore** under any model to study the same device in the physics playground.

1. Select any C statement to pause at that step. Watch the amber label follow the active component. The meter shows the low eight bits of the selected value.
2. Move the slider or type an exact input and press Enter to reach the target. In the first lesson you can spell READY on the OLED one letter at a time. **Hint** gives a direction and **Show me** gives an example. A first success chimes and saves automatically. You can see target counts in the chapter recap and **Saved**. Challenges and builds award XP independently.
3. Select **Edit C** to see the full program, change it, download a .c file or **Run on model** with the local Clang compiler. Keep the final printout to three signed integers for input, operation and result. Moving the slider, choosing **Restore** or leaving the lab discards experimental edits. Save a copy to keep them. Lab runs leave your course editor alone.
4. Drag to orbit the hardware, zoom toward the active part with the magnifiers and double-click to reset the camera. In the larger viewer the wheel also zooms. Drag the timeline to replay a transition. The renderer pauses offscreen. With reduced motion it starts paused.

The slider uses precomputed Clang results. Ten interactive models illustrate possible uses of those results in slow motion. Signal paths, silicon highlights, memory cells and moving parts are simplified teaching views. The experiments run locally in WebAssembly and do not control devices or run native CUDA kernels. WebGL 2 adapts the resolution during motion. On supported graphics hardware a depth pass adds contact shadows and close-up focus. The renderer can reuse the stationary board while parts move. Pause to inspect the whole scene in detail. Without WebGL 2 the course shows a bit-level signal view alongside the trace.

## Physics playground

Select **Hardware → Physics playground** and choose one of the ten devices. Each has presets, continuous controls, an editable C function and a graph. Select a meter to plot that quantity. **Pin readings** captures all four measurements for comparison. **Pause** freezes the simulation. **Step** advances by the model’s indicated time increment. **Reset** restores the controls and clears the plot. Changes to your C function save locally per device.

Try the fan first. Pin its readings when the motor is running, restrict airflow, then reopen the vents. Even while the motor speeds up, a restricted duct can pass very little air. Compare the two temperature readings. The interface conducts heat from the chip to the sink and the sink transfers it to the air.

The settings are representative values. The notes below each device explain the assumptions, clock scale, equations and limits. The models teach relationships rather than certifying a design. The processor displays represent selected electrical paths. The disk uses 64 exaggerated track bands. Angles, heat colors, signal traces and cutaways are explanatory overlays. Use component documentation and measurements for real designs.

The physical models draw on [fan and system curves](https://webcontent.greenheck.com/atg-cms-prod/docs/default-source/pdf-downloads/industry-articles/hpac_basic-fan-selection.pdf), [thermal modeling](https://www.ti.com/lit/an/slvae30e/slvae30e.pdf), [loudspeaker electromechanics](https://cds.comsol.com/model/download/39132/loudspeaker_driver.pdf), [LED series resistance](https://learn.sparkfun.com/tutorials/resistors/example-applications), [open-drain timing](https://www.ti.com/lit/an/slva689a/slva689a.pdf), [CMOS switching power](https://www.ti.com/lit/an/scaa035b/scaa035b.pdf), [UART reception](https://onlinedocs.microchip.com/oxy/GUID-FE7C04FE-3F77-40DF-9EBC-0B59D367E555-en-US-4/GUID-D742E4B3-493C-4FD7-8A7C-DE55893B1017.html) and [matrix scanning](https://www.ti.com/lit/ds/symlink/lp5866.pdf).

## Appearance and progress

The sun or moon beside your XP switches between light and dark themes. The theme and sound preferences survive resets. Each updated course edition automatically clears course progress, including step positions, lesson and project drafts, bookmarks, hardware targets and any prior reset undo copy on first launch. Reopening the same edition keeps the normal autosave. Standalone Playground code and bench C functions survive an edition change. The browser and desktop keep separate saves. A manual reset within one edition has the following controls.

- In one editor use the circular arrow and **Reset code** to restore the original starter and sample input. A challenge returns to its TODOs. Earned XP stays.
- To start over, choose **Saved → Reset course progress → Reset progress and TODOs**. This clears completions, XP, streak, flashcards, quick checks, hardware targets and every challenge and project draft and edited input. Tutorial edits, Playground, bookmarks and sound preferences stay.
- **Saved → Undo last reset** replaces current work with the save immediately before the most recent course reset on this device. Export a backup first to keep a separate copy. The browser and Windows app have independent saves.

## How to use a lesson

Open the chapter list and search with the menu at the upper left. Press Escape to close it. The cloud icon at the upper right opens **Saved**.

Use **Next** and **Back** to move through one page at a time. The green **Step** menu lists the whole lesson and lets you jump to a section. Each lesson remembers your place. Try the first lesson by changing the greeting, predicting what a missing backslash does and then writing your own second line.

1. Predict the output, then select **Run code** or press Ctrl+Enter. Change one thing and run again. **Input** edits the bytes passed to standard input. **Key terms** on the introduction and **Compare output** on the walkthrough give you extra help on demand.
2. Each of the 305 guided lessons has two coding challenges and a quick check. You have separate drafts for the example and each challenge. Replace the TODO and choose **Check answer**. The compiler checks your program with the course inputs. Some exercises change the starting values too. Technique checks look at the code you added. For example, the voltage divider expects floating-point division and rejects a constant result. These checks can miss a valid alternative. Try your own approaches in Playground.
3. Use **Hint** freely. Repeat attempts cost nothing. Correct answers unlock **Next**. Passing both coding challenges earns 25 XP once for the lesson. If you jump to the final exercise, **Finish challenges** takes you to unfinished work. Five completions raise your level. Your streak counts local calendar days when you finish a lesson or project.
4. After a chapter, use **Flashcards** and rebuild a favorite program in **Playground** with the starter erased. Try empty input, one element, an exact boundary and a repeated value. Explain each memory access before moving on.
5. Choose **Saved** for bookmarks, the four native lab downloads and backup controls. Drafts, current lesson, cards and progress live in local storage for this exact browser and address. Use Export save before switching browsers or clearing site data. Restore backup replaces progress after confirmation. Keep one active course tab.
6. A short chime plays for correct challenge submissions and **Got it** on flashcards. Choose **Saved → Success chime** to switch it off or back on. Enabling it plays a preview. This preference stays in the current browser, separate from your progress backup.

## Course path

The course has 101 chapters, 305 guided lessons and 20 integration projects. The course uses stable lesson IDs, including the interleaved project builds.

Choose **Chapter recap** in the outline to review skills or return to an unfinished lesson. Use **Idea map** to jump to a project track. Search the outline by title, skill or chapter number. Chapters 18–101 each contain two guided steps inside a larger file. The tutorial shows a work in progress. Inspect the selected line, trace what the surrounding functions do and experiment before opening the challenge.

| Chapters | Integration project | Skills to combine |
| --- | --- | --- |
| 1–3 | Serial monitor | Byte streams, decisions and percentages |
| 4–6 | Rolling recorder | Functions, pointers, bounded rings and time order |
| 7–9 | Packet inspector | Structures, formatted I/O and bit fields |
| 10–12 | Bounded spooler | Queue ownership, backpressure and an atomic loss counter |
| 13–14 | Board bring-up | Instruction fields, volatile I/O and GPIO masks |
| 15–17 | Compute dispatcher | Buffer validation, block geometry and tail handling |
| 18–23 | Telemetry intake | Record framing, numeric validation and aggregation |
| 24–29 | Binary wire protocol | Endianness, CRC, encoding and decoding |
| 30–35 | Embedded packet pool | Free lists, ownership tickets and invariant checks |
| 36–41 | Sensor mesh | Directed graphs, shortest paths and route reconstruction |
| 42–47 | Expression language | Recursive descent, precedence and diagnostic positions |
| 48–53 | Crash recovery | Commit markers, replay, deletion and corruption |
| 54–59 | Fixed-point audio | Scaling, saturation, FIR convolution and signal meters |
| 60–65 | Interrupt-driven UART | SPSC communication, acquire/release and overload |
| 66–71 | I²C driver | Nonblocking transitions, repeated START and rollover |
| 72–77 | Thumb interpreter | Fetch, decode, execute, flags and fault traces |
| 78–83 | Scheduling | Periodic jobs, absolute deadlines, preemption and accounting |
| 84–89 | Virtual memory | Address translation, clock replacement and writeback |
| 90–95 | Rasterizer | Edge tests, clipping, depth testing and padded framebuffers |
| 96–101 | CUDA tile laboratory | Reference products, tiled loads, synchronization and verification |

Each project guides you through a plan, a prediction and a test case. Then tackle one component per page. Your code stays in one shared file. **Check part** uses reference code for unfinished components in a temporary test copy. Preserve the numbered Part comments. The final page offers **Test progress** to check a partial solution and **Check build** to run the whole project with your own code for 25 XP. Use the download icon to keep a local C file of your current work. The projects are teaching implementations with bounded inputs. For example, the interrupt trace does not run concurrent threads and the matrix simulator does not execute a GPU kernel.

## Reading alongside Kernighan and Ritchie

The original teaching examples here are organized around hardware. This guide maps the second edition’s main subjects to practice. Keep the book for its complete reference material, fuller derivations and original exercises.

| Book area | Course chapters | Independent checkpoint |
| --- | --- | --- |
| 1. Tutorial | 01–05 | Write a stream filter reporting characters, lines, words and longest line. Decide what happens when a line exceeds the buffer. |
| 2. Types and expressions | 02, 08–10 | Extract an unsigned packet field, convert to decimal and reject values outside its width. |
| 3. Control flow | 03, 05, 07 | Compare linear and binary search on even, odd and empty arrays. Explain the loop invariant. |
| 4. Functions and program structure | 04, 05, 10, 17 | Split the postfix calculator into stack.c, stack.h and main.c. Hide storage behind static and test underflow, overflow and malformed input. |
| 5. Pointers and arrays | 06, 08, 11 | Read lines into owned storage. Sort by pointer with a comparator chosen by a command-line flag. Write a small declaration reader that handles stars, parentheses and array suffixes. |
| 6. Structures | 07, 14 | Implement word counting with a search tree. Repeat with a hash table and compare sorted input. Release every node. |
| 7. Input and output | 08, 11 | Build a numbered file filter with bounded formatting and a nonzero exit status on error. Test a missing file and final line without newline. |
| 8. Unix | 11, 15 | Do the Unix lab. Build a small allocator over an aligned byte array. Split a free region, free adjacent blocks and prove a larger request can reuse their space. |
| A. Language reference | 02–10 | Trace declarations, conversions, linkage, lifetime, qualifiers, expressions and preprocessing in your own sources. |
| B. Library | 05–12 | Explore stream, memory, conversion, sorting, math, time, signals and diagnostic interfaces. Look up unfamiliar functions before calling them. |
| C. Language changes | 04, 10 | Compare old declarations with modern prototypes and build a current version with warnings enabled. |

## From browser to hardware

The editor uses Clang 22 with GNU C23 for wasm32-wasi in a worker. Runs are isolated from native files and devices and time out after 20 seconds. The memory model, available headers and ABI differ from desktop and embedded targets. Browser exercises on Unix, threads, ARM, devices, kernels and GPU execution use models. They cannot validate timing, hardware behavior, actual races or driver compatibility.

Extract each lab and read its README. Suggested order is Unix on Linux or WSL, the Cortex-M3 cooperative kernel under QEMU, a non-wireless Raspberry Pi Pico, then SAXPY on NVIDIA hardware. The kernel is a minimal boot and task-dispatch exercise. A larger OS would need interrupt handling, isolation, resource management, drivers and more. The CUDA lab uses CUDA C++.

## Source edition

On x64 Windows with Node 22 or newer, run npm ci then npm run build:windows to regenerate Learn C.exe. The build uses Windows tar.exe, the .NET Framework compiler and a checksum-verified Microsoft WebView2 SDK downloaded from NuGet on the first build. Close the desktop app before rebuilding. For the desktop smoke test, run the executable with --self-test from desktop\build twice. It writes self-test.log and keeps a separate test-profile in that working directory. The second launch checks saved progress and the other download type.

Use npm ci then npm run build and npm start. The front end hashes the published files to identify a changed edition. When a particular update should keep existing progress, build the web assets with node build.mjs --keep-progress and package them directly with node desktop/build.mjs. Edit readings.lab for the new lesson essays. The build generates examples.json from the verified labs. Run node hardware/physics-test.mjs for model and reading checks. Run npm test for tutorial and reference checks. With port 4377 free and Chrome installed, node browser-test.mjs checks the interactive path in a temporary browser profile. When the course is already running, set USE_RUNNING_COURSE=1 before running that test. The original lessons are in course.mjs and foundations.mjs. The project tracks are in projects/*.lab and builds.mjs. After editing those tracks run npm run course to regenerate projects.json and the browser bundle. The generator runs reference programs to create expected outputs. Review changes to those outputs before accepting new fixtures. The lesson questions and explanations are in field.lab. Run node compile-walkthroughs.mjs after changing tutorial examples to refresh walkthroughs.json. Edit hardware/lessons.txt for lesson labs or hardware/chapters.txt for chapter demos. Run npm run hardware to regenerate the compiled traces and browser bundle. Run node hardware/compile.mjs --standalone to also test the downloadable programs independently. Run npm run test:hardware for the interactive Chrome checks. The separate hardware lab source folders are in labs and zipped downloads in public/labs.

## Further reading

- [Jad Joubran’s Learn JavaScript](https://learnjavascript.online/) for the short lesson and practice format
- [The C Programming Language, second edition](https://www.informit.com/store/c-programming-language-9780133086232)
- [QEMU MPS2 boards](https://www.qemu.org/docs/master/system/arm/mps2.html)
- [Pico examples](https://github.com/raspberrypi/pico-examples)
- [CUDA programming guide](https://docs.nvidia.com/cuda/cuda-programming-guide/)
