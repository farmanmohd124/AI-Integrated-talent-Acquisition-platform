package com.hireiq.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.concurrent.ConcurrentHashMap;

@Service
@Slf4j
public class LoginAttemptService {

    private static final int MAX_ATTEMPTS = 5;
    private static final long BLOCK_DURATION_MS = 15L * 60 * 1000; // 15 minutes

    // value: [attemptCount, blockUntilEpochMs]
    private final ConcurrentHashMap<String, long[]> attempts = new ConcurrentHashMap<>();

    public boolean isBlocked(String email) {
        long[] data = attempts.get(email.toLowerCase());
        if (data == null || data[0] < MAX_ATTEMPTS) return false;
        if (System.currentTimeMillis() < data[1]) return true;
        attempts.remove(email.toLowerCase()); // block expired
        return false;
    }

    public long remainingBlockSeconds(String email) {
        long[] data = attempts.get(email.toLowerCase());
        if (data == null) return 0;
        long remaining = data[1] - System.currentTimeMillis();
        return remaining > 0 ? remaining / 1000 : 0;
    }

    public void recordFailure(String email) {
        long[] data = attempts.computeIfAbsent(email.toLowerCase(), k -> new long[]{0, 0});
        data[0]++;
        if (data[0] >= MAX_ATTEMPTS) {
            data[1] = System.currentTimeMillis() + BLOCK_DURATION_MS;
            log.warn("Login blocked for {} after {} failed attempts. Unblocks in 15 min.", email, MAX_ATTEMPTS);
        }
    }

    public void clearAttempts(String email) {
        attempts.remove(email.toLowerCase());
    }
}
