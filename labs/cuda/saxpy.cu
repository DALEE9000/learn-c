#include <cuda_runtime.h>
#include <cstdio>
#include <cstdlib>
#define CHECK(call) do { cudaError_t e=(call); if(e!=cudaSuccess) { \
    std::fprintf(stderr,"%s\n",cudaGetErrorString(e)); std::exit(1); } } while (0)

__global__ void saxpy(float a, const float *x, float *y, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) y[i] = a * x[i] + y[i];
}

int main() {
    constexpr int n = 1025, threads = 256;
    constexpr size_t bytes = n * sizeof(float);
    float x[n], y[n], *dx, *dy;
    for(int i=0;i<n;++i) { x[i]=i; y[i]=1; }
    CHECK(cudaMalloc(&dx, bytes));
    CHECK(cudaMalloc(&dy, bytes));
    CHECK(cudaMemcpy(dx,x,bytes,cudaMemcpyHostToDevice));
    CHECK(cudaMemcpy(dy,y,bytes,cudaMemcpyHostToDevice));
    saxpy<<<(n+threads-1)/threads,threads>>>(2,dx,dy,n);
    CHECK(cudaGetLastError());
    CHECK(cudaDeviceSynchronize());
    CHECK(cudaMemcpy(y,dy,bytes,cudaMemcpyDeviceToHost));
    CHECK(cudaFree(dx));
    CHECK(cudaFree(dy));
    for(int i=0;i<n;++i) if(y[i]!=2*i+1) {
        std::printf("Mismatch at %d\n",i);
        return 1;
    }
    std::printf("%d correct results\n",n);
}
