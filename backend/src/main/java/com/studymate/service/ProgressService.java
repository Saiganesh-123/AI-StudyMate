package com.studymate.service;

import com.studymate.entity.ActivityType;
import com.studymate.entity.Progress;
import com.studymate.entity.Subject;
import com.studymate.entity.User;
import com.studymate.repository.ProgressRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

@Service
public class ProgressService {

    private final ProgressRepository progressRepository;

    public ProgressService(ProgressRepository progressRepository) {
        this.progressRepository = progressRepository;
    }

    public void logActivity(
            User user,
            Subject subject,
            ActivityType type,
            String description,
            int studyMinutes,
            int topicsCompleted,
            int tasksCompleted,
            int quizzesTaken,
            LocalDate activityDate
    ) {
        Progress progress = new Progress();
        progress.setUser(user);
        progress.setSubject(subject);
        progress.setActivityDate(activityDate != null ? activityDate : LocalDate.now());
        progress.setActivityType(type);
        progress.setDescription(description);
        progress.setStudyMinutes(Math.max(0, studyMinutes));
        progress.setTopicsCompleted(Math.max(0, topicsCompleted));
        progress.setTasksCompleted(Math.max(0, tasksCompleted));
        progress.setQuizzesTaken(Math.max(0, quizzesTaken));
        progressRepository.save(progress);
    }

    public int calculateCurrentStreak(Long userId) {
        List<Progress> entries = progressRepository.findByUserIdOrderByActivityDateDesc(userId);
        if (entries.isEmpty()) {
            return 0;
        }
        Set<LocalDate> activeDates = new TreeSet<>((a, b) -> b.compareTo(a));
        for (Progress p : entries) {
            if (p.getStudyMinutes() > 0 || p.getTopicsCompleted() > 0 || p.getTasksCompleted() > 0 || p.getQuizzesTaken() > 0) {
                activeDates.add(p.getActivityDate());
            }
        }
        if (activeDates.isEmpty()) {
            return 0;
        }
        LocalDate cursor = LocalDate.now();
        if (!activeDates.contains(cursor)) {
            cursor = cursor.minusDays(1);
            if (!activeDates.contains(cursor)) {
                return 0;
            }
        }
        int streak = 0;
        while (activeDates.contains(cursor)) {
            streak++;
            cursor = cursor.minusDays(1);
        }
        return streak;
    }

    public int calculateLongestStreak(Long userId) {
        List<Progress> entries = progressRepository.findByUserIdOrderByActivityDateDesc(userId);
        Set<LocalDate> activeDates = new TreeSet<>();
        for (Progress p : entries) {
            if (p.getStudyMinutes() > 0 || p.getTopicsCompleted() > 0 || p.getTasksCompleted() > 0 || p.getQuizzesTaken() > 0) {
                activeDates.add(p.getActivityDate());
            }
        }
        int longest = 0;
        int current = 0;
        LocalDate prev = null;
        for (LocalDate d : activeDates) {
            if (prev != null && prev.plusDays(1).equals(d)) {
                current++;
            } else {
                current = 1;
            }
            longest = Math.max(longest, current);
            prev = d;
        }
        return longest;
    }
}
