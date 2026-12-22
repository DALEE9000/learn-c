# A real grid

Use an NVIDIA GPU supported by your CUDA toolkit, a compatible driver and a configured host C++ compiler. The .cu file uses CUDA C++ for device launch syntax.

```sh
nvcc -O2 saxpy.cu -o saxpy
```

Run ./saxpy on Linux or .\saxpy.exe in Windows PowerShell.

1. Predict how many blocks launch. Four blocks cover 1024 entries. Only the first thread in block five has useful work. The guard prevents out-of-bounds access.
2. Trace the two host-to-device copies, the launch, synchronization and the copy back. Expect 1025 correct results.
3. Repeat for lengths 255, 256 and 257 and thread counts 64 and 128. Keep the CPU check. Exact comparison is appropriate for these small integer-valued floats.
4. Launch the kernel twice before copying back. Change the CPU reference to 4*i+1 and verify the result.
5. Stretch goal — allocate larger host arrays on the heap, warm up the GPU, and use CUDA events around ten launches. Compare average kernel time to wall time including allocation and transfers. Synchronize before reading the ending time. Explain why a small input might run faster entirely on the CPU.
