#define _POSIX_C_SOURCE 200809L
#include <dirent.h>
#include <errno.h>
#include <fcntl.h>
#include <inttypes.h>
#include <stdio.h>
#include <sys/stat.h>
#include <unistd.h>

static int count_lines(int fd, uintmax_t *lines) {
    char buf[4096];
    *lines = 0;
    for (;;) {
        ssize_t n = read(fd, buf, sizeof buf);
        if (n < 0 && errno == EINTR) continue;
        if (n < 0) return -1;
        if (n == 0) return 0;
        for (ssize_t i = 0; i < n; ++i)
            if (buf[i] == '\n') ++*lines;
    }
}

int main(int argc, char **argv) {
    DIR *dir = opendir(argc > 1 ? argv[1] : ".");
    if (!dir) { perror("opendir"); return 1; }
    int rc = 0;
    for (;;) {
        errno = 0;
        struct dirent *e = readdir(dir);
        if (!e) {
            if (errno) { perror("readdir"); rc = 1; }
            break;
        }
        struct stat st;
        if (fstatat(dirfd(dir), e->d_name, &st, AT_SYMLINK_NOFOLLOW) < 0) {
            perror(e->d_name); rc = 1; continue;
        }
        if (!S_ISREG(st.st_mode)) continue;
        int fd = openat(dirfd(dir), e->d_name, O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
        if (fd < 0) { perror(e->d_name); rc = 1; continue; }
        uintmax_t lines;
        if (count_lines(fd, &lines) < 0) { perror("read"); rc = 1; }
        else printf("%" PRIuMAX " %s\n", lines, e->d_name);
        if (close(fd) < 0) { perror("close"); rc = 1; }
    }
    if (closedir(dir) < 0) { perror("closedir"); rc = 1; }
    return rc;
}
