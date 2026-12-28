package com.studymate.service;

import com.studymate.dto.UserDtos.*;
import com.studymate.entity.User;
import com.studymate.exception.BadRequestException;
import com.studymate.exception.ResourceNotFoundException;
import com.studymate.repository.ChatHistoryRepository;
import com.studymate.repository.ProgressRepository;
import com.studymate.repository.QuizAttemptRepository;
import com.studymate.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ProgressRepository progressRepository;
    private final ChatHistoryRepository chatHistoryRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            ProgressRepository progressRepository,
            ChatHistoryRepository chatHistoryRepository,
            QuizAttemptRepository quizAttemptRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.progressRepository = progressRepository;
        this.chatHistoryRepository = chatHistoryRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User getEntityById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long userId) {
        return toProfileResponse(getEntityById(userId));
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = getEntityById(userId);
        user.setFullName(request.fullName().trim());
        user.setAvatarUrl(blankToNull(request.avatarUrl()));
        user.setInstitution(blankToNull(request.institution()));
        user.setMajor(blankToNull(request.major()));
        user.setAcademicYear(blankToNull(request.academicYear()));
        user.setBio(blankToNull(request.bio()));
        return toProfileResponse(userRepository.save(user));
    }

    @Transactional
    public UserProfileResponse updatePreferences(Long userId, UpdatePreferencesRequest request) {
        User user = getEntityById(userId);
        user.setDailyStudyGoalHours(request.dailyStudyGoalHours());
        user.setPreferredStudyTime(request.preferredStudyTime().trim().toUpperCase());
        user.setPreferredSessionMinutes(request.preferredSessionMinutes());
        user.setPreferredBreakMinutes(request.preferredBreakMinutes());
        user.setLearningStyle(request.learningStyle().trim().toUpperCase());
        user.setEmailNotifications(request.emailNotifications());
        user.setStudyReminders(request.studyReminders());
        return toProfileResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = getEntityById(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must be different from your current password.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Transactional
    public void deleteAccount(Long userId) {
        User user = getEntityById(userId);
        // Explicitly remove child rows without User-side @OneToMany cascade mappings
        progressRepository.deleteByUserId(userId);
        chatHistoryRepository.deleteByUserId(userId);
        quizAttemptRepository.deleteByUserId(userId);
        userRepository.delete(user);
    }

    public UserProfileResponse toProfileResponse(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getAvatarUrl(),
                user.getInstitution(),
                user.getMajor(),
                user.getAcademicYear(),
                user.getBio(),
                user.getDailyStudyGoalHours(),
                user.getPreferredStudyTime(),
                user.getPreferredSessionMinutes(),
                user.getPreferredBreakMinutes(),
                user.getLearningStyle(),
                user.getEmailNotifications(),
                user.getStudyReminders(),
                user.getCreatedAt()
        );
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
