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
 * state is:
 *   0 = app not available for this account / not selected
 *   1 = this account does not have access to Phoenix (auto switch-back)
 *   2 = allowed
 *
 * Patch the access-state producer and its wrapper to always report 2.
 * Offsets and expected bytes are for Discord 361.5 Alpha arm64; other builds
 * are left untouched.
 */
#define ACCESS_FN_OFFSET 0x3904894ULL
#define ACCESS_SELECTOR_OFFSET 0x3916308ULL

static const uint8_t ACCESS_FN_ORIG[20] = {
    0xff, 0x03, 0x02, 0xd1, 0xfd, 0x7b, 0x04, 0xa9, 0xf7, 0x2b,
    0x00, 0xf9, 0xf6, 0x57, 0x06, 0xa9, 0xf4, 0x4f, 0x07, 0xa9
};
static const uint8_t ACCESS_FN_PATCH[20] = {
    0x49, 0x00, 0x80, 0x52, /* mov w9, #2 */
    0x09, 0x01, 0x00, 0x39, /* strb w9, [x8] */
    0x1f, 0x05, 0x00, 0xf9, /* str xzr, [x8, #8] */
    0x1f, 0x09, 0x00, 0xf9, /* str xzr, [x8, #16] */
    0xc0, 0x03, 0x5f, 0xd6  /* ret */
};

static const uint8_t SELECTOR_ORIG[8] = {
    0xff, 0x03, 0x01, 0xd1, /* sub sp, sp, #0x40 */
    0xfd, 0x7b, 0x02, 0xa9  /* stp x29, x30, [sp, #0x20] */
};
static const uint8_t SELECTOR_PATCH[8] = {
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

/* Returns 1 when patched/already patched, 0 on mismatch, -1 on memory error. */
static int patch_bytes(uintptr_t base, uint64_t offset,
                       const uint8_t *original, const uint8_t *patch, size_t len,
                       const char *name) {
    uint8_t *target = (uint8_t *)(base + offset);
    if (memcmp(target, patch, len) == 0) return 1;
    if (memcmp(target, original, len) != 0) {
        LOGE("%s bytes mismatch at libapp.so+0x%llx; unsupported Discord build?",
             name, (unsigned long long)offset);
        return 0;
    }

    long page_size = sysconf(_SC_PAGESIZE);
    if (page_size <= 0) page_size = 4096;
    uintptr_t start = (uintptr_t)target & ~((uintptr_t)page_size - 1);
    uintptr_t end = ((uintptr_t)target + len + (uintptr_t)page_size - 1) &
                    ~((uintptr_t)page_size - 1);
    size_t span = (size_t)(end - start);

    if (mprotect((void *)start, span, PROT_READ | PROT_WRITE | PROT_EXEC) != 0) {
        LOGE("mprotect RWX failed for %s (%p)", name, (void *)start);
        return -1;
    }
    memcpy(target, patch, len);
    __builtin___clear_cache((char *)target, (char *)(target + len));
    if (mprotect((void *)start, span, PROT_READ | PROT_EXEC) != 0) {
        LOGW("mprotect RX restore failed for %s (%p)", name, (void *)start);
    }
    LOGI("patched Phoenix %s at libapp.so+0x%llx", name, (unsigned long long)offset);
    return 1;
}

static int patch_libapp_once(uintptr_t base) {
    int a = patch_bytes(base, ACCESS_FN_OFFSET,
                        ACCESS_FN_ORIG, ACCESS_FN_PATCH, sizeof(ACCESS_FN_PATCH),
                        "ClientAccessGate state producer");
    if (a < 0) return -1;
    int b = patch_bytes(base, ACCESS_SELECTOR_OFFSET,
                        SELECTOR_ORIG, SELECTOR_PATCH, sizeof(SELECTOR_PATCH),
                        "ClientAccessGate selector");
    if (b < 0) return -1;
    if (a == 0 || b == 0) return -1;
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
