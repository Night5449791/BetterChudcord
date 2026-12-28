#include <android/log.h>
#include <link.h>
#include <pthread.h>
#include <stdint.h>
#include <string.h>
#include <sys/mman.h>
#include <unistd.h>

#define LOG_TAG "BetterChudcordNative"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)
#define LOGW(...) __android_log_print(ANDROID_LOG_WARN, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)

/*
 * Discord 361.5 (361205) Phoenix native client: libapp.so.
 *
 * libdiscord_ops_surfaces::client_access::ClientAccessGate queries the
 * "2026-11-phoenix-app-access" Apex experiment. In 361.5 the account-access
 * selector at libapp.so + 0x3916308 returns:
 *   0 = app not available for this account / not selected
 *   1 = this account does not have access to Phoenix (auto switch-back)
 *   2 = allowed
 *
 * Patch that selector to always return 2. Offsets and expected bytes are for
 * Discord 361.5 Alpha arm64; other builds are left untouched.
 */
#define ACCESS_SELECTOR_OFFSET 0x3916308ULL

static const uint8_t ORIGINAL_BYTES[8] = {
    0xff, 0x03, 0x01, 0xd1, /* sub sp, sp, #0x40 */
    0xfd, 0x7b, 0x02, 0xa9  /* stp x29, x30, [sp, #0x20] */
};
static const uint8_t PATCHED_BYTES[8] = {
    0x40, 0x00, 0x80, 0x52, /* mov w0, #2 */
    0xc0, 0x03, 0x5f, 0xd6  /* ret */
};

static int find_libapp_cb(struct dl_phdr_info *info, size_t size, void *data) {
    (void)size;
    if (info->dlpi_name != NULL && strstr(info->dlpi_name, "libapp.so") != NULL) {
        *(uintptr_t *)data = (uintptr_t)info->dlpi_addr;
        return 1;
    }
    return 0;
}

static uintptr_t find_libapp_base(void) {
    uintptr_t base = 0;
    dl_iterate_phdr(find_libapp_cb, &base);
    return base;
}

/* Returns 1 when patched (or already patched), 0 when not ready, -1 on mismatch/error. */
static int patch_libapp_once(uintptr_t base) {
    uint8_t *target = (uint8_t *)(base + ACCESS_SELECTOR_OFFSET);

    if (memcmp(target, PATCHED_BYTES, sizeof(PATCHED_BYTES)) == 0) {
        return 1;
    }
    if (memcmp(target, ORIGINAL_BYTES, sizeof(ORIGINAL_BYTES)) != 0) {
        LOGE("libapp.so access selector bytes mismatch at %p; unsupported Discord build?", target);
        return -1;
    }

    long page_size = sysconf(_SC_PAGESIZE);
    if (page_size <= 0) page_size = 4096;
    uintptr_t page = (uintptr_t)target & ~((uintptr_t)page_size - 1);
    size_t span = (size_t)page_size;

    if (mprotect((void *)page, span, PROT_READ | PROT_WRITE | PROT_EXEC) != 0) {
        LOGE("mprotect RWX failed for %p", (void *)page);
        return -1;
    }
    memcpy(target, PATCHED_BYTES, sizeof(PATCHED_BYTES));
    __builtin___clear_cache((char *)target, (char *)(target + sizeof(PATCHED_BYTES)));
    if (mprotect((void *)page, span, PROT_READ | PROT_EXEC) != 0) {
        LOGW("mprotect RX restore failed for %p (patch remains)", (void *)page);
    }

    LOGI("patched Phoenix ClientAccessGate at libapp.so+0x%llx", (unsigned long long)ACCESS_SELECTOR_OFFSET);
    return 1;
}

static void *patch_thread(void *arg) {
    (void)arg;
    for (int i = 0; i < 1500; ++i) { /* up to ~30s */
        uintptr_t base = find_libapp_base();
        if (base != 0) {
            int result = patch_libapp_once(base);
            if (result != 0) return NULL;
        }
        usleep(20000);
    }
    LOGW("libapp.so was not found or not patched within timeout");
    return NULL;
}

__attribute__((constructor)) static void betterchudcord_native_init(void) {
    pthread_t thread;
    if (pthread_create(&thread, NULL, patch_thread, NULL) == 0) {
        pthread_detach(thread);
    } else {
        LOGE("failed to create libapp patch thread");
    }
}
