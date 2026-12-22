# Scan a directory on Linux or WSL

Use a fresh folder. The program lists regular files one level deep and counts newline bytes. It does not follow symbolic links.

~~~sh
cc -std=c17 -g -Wall -Wextra -Wpedantic scan.c -o scan
mkdir example
printf 'a\nb\n' > example/two
printf 'partial' > example/zero
./scan example
wc -l example/*
~~~

Expect 2 for two and 0 for zero, in either order. A missing final newline matters. Read count_lines first. Unlike fread, read uses a signed result to distinguish failure, EOF and a positive byte count. The caller owns the descriptor and closes it even when counting fails.

1. Change the buffer to three bytes and confirm the counts stay the same. Run strace -e read,openat,close ./scan example on Linux to see the extra calls.
2. Add a byte counter through a second output parameter. Expect 4 and 7 bytes. Check files larger than the buffer.
3. Add a -w switch to count words. Preserve the inside-word state between reads and test a word that crosses the three-byte boundary.
4. Write a second implementation using fopen, fgets or fread, ferror and fclose. Compare both on an empty file, a file with embedded zero bytes and a very long line.
5. Use lseek to return a regular file to offset zero and count twice. Try seeking on a pipe in a separate program and inspect errno. Explain why a streaming design avoids this dependency.
