package com.smartschool.userservice.service;

import com.smartschool.userservice.dto.UserDto;
import com.smartschool.userservice.dto.UserRegistrationDto;
import com.smartschool.userservice.dto.UserUpdateDto;
import com.smartschool.userservice.dto.UserDashboardDto;
import com.smartschool.userservice.dto.UserActivityDto;
import com.smartschool.userservice.dto.UserProfileStatsDto;
import com.smartschool.userservice.entity.Role;
import com.smartschool.userservice.entity.User;
import com.smartschool.userservice.repository.RoleRepository;
import com.smartschool.userservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService implements UserDetailsService {
    
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }
    
    public List<UserDto> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        return convertToDto(user);
    }
    
    public UserDto getUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));
        return convertToDto(user);
    }
    
    public UserDto getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        return convertToDto(user);
    }
    
    public UserDto registerUser(UserRegistrationDto registrationDto) {
        // Check if username or email already exists
        if (userRepository.existsByUsername(registrationDto.getUsername())) {
            throw new RuntimeException("Username already exists: " + registrationDto.getUsername());
        }
        
        if (userRepository.existsByEmail(registrationDto.getEmail())) {
            throw new RuntimeException("Email already exists: " + registrationDto.getEmail());
        }
        
        // Get default role
        Role defaultRole = roleRepository.findByName("STUDENT")
                .orElseThrow(() -> new RuntimeException("Default role not found"));
        
        // Create new user
        User user = User.builder()
                .username(registrationDto.getUsername())
                .email(registrationDto.getEmail())
                .password(passwordEncoder.encode(registrationDto.getPassword()))
                .firstName(registrationDto.getFirstName())
                .lastName(registrationDto.getLastName())
                .phoneNumber(registrationDto.getPhoneNumber())
                .isActive(true)
                .isVerified(false)
                .verificationToken(generateVerificationToken())
                .verificationExpires(LocalDateTime.now().plusHours(24))
                .roles(Set.of(defaultRole))
                .build();
        
        User savedUser = userRepository.save(user);
        return convertToDto(savedUser);
    }
    
    public UserDto updateUser(Long id, UserUpdateDto updateDto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        
        user.setFirstName(updateDto.getFirstName());
        user.setLastName(updateDto.getLastName());
        user.setPhoneNumber(updateDto.getPhoneNumber());
        user.setProfileImageUrl(updateDto.getProfileImageUrl());
        
        if (updateDto.getEmail() != null && !updateDto.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(updateDto.getEmail())) {
                throw new RuntimeException("Email already exists: " + updateDto.getEmail());
            }
            user.setEmail(updateDto.getEmail());
            user.setIsVerified(false); // Require re-verification for new email
        }
        
        User updatedUser = userRepository.save(user);
        return convertToDto(updatedUser);
    }
    
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        
        user.setIsActive(false);
        userRepository.save(user);
    }
    
    public void assignRole(Long userId, String roleName) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new RuntimeException("Role not found: " + roleName));
        
        user.getRoles().add(role);
        userRepository.save(user);
    }
    
    public void removeRole(Long userId, String roleName) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        user.getRoles().removeIf(role -> role.getName().equals(roleName));
        userRepository.save(user);
    }
    
    public List<UserDto> getUsersByRole(String roleName) {
        return userRepository.findByRoleName(roleName)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<UserDto> searchUsers(String query) {
        return userRepository.searchUsers(query)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public void updateLastLogin(String username) {
        userRepository.findByUsername(username).ifPresent(user -> {
            user.setLastLogin(LocalDateTime.now());
            userRepository.save(user);
        });
    }
    
    public void verifyUser(String token) {
        User user = userRepository.findByVerificationToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid verification token"));
        
        if (user.getVerificationExpires().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Verification token expired");
        }
        
        user.setIsVerified(true);
        user.setVerificationToken(null);
        user.setVerificationExpires(null);
        userRepository.save(user);
    }
    
    public void initiatePasswordReset(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        
        String resetToken = generatePasswordResetToken();
        user.setPasswordResetToken(resetToken);
        user.setPasswordResetExpires(LocalDateTime.now().plusHours(1));
        userRepository.save(user);
        
        // Here you would send email with reset link
        // emailService.sendPasswordResetEmail(user.getEmail(), resetToken);
    }
    
    public void resetPassword(String token, String newPassword) {
        User user = userRepository.findByPasswordResetToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid password reset token"));
        
        if (user.getPasswordResetExpires().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Password reset token expired");
        }
        
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setPasswordResetToken(null);
        user.setPasswordResetExpires(null);
        userRepository.save(user);
    }
    
    public Map<String, Object> getUserStats() {
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countActiveUsers();
        long verifiedUsers = userRepository.countVerifiedUsers();
        long admins = userRepository.countByRoleName("ADMIN");
        long teachers = userRepository.countByRoleName("TEACHER");
        long students = userRepository.countByRoleName("STUDENT");
        
        return Map.of(
            "totalUsers", totalUsers,
            "activeUsers", activeUsers,
            "verifiedUsers", verifiedUsers,
            "inactiveUsers", totalUsers - activeUsers,
            "admins", admins,
            "teachers", teachers,
            "students", students
        );
    }
    
    private String generateVerificationToken() {
        return UUID.randomUUID().toString();
    }
    
    private String generatePasswordResetToken() {
        return UUID.randomUUID().toString();
    }
    
    // Dashboard-specific methods
    public UserDashboardDto getUserDashboard(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        UserProfileStatsDto profileStats = getUserProfileStats(userId);
        List<UserActivityDto> recentActivities = getUserActivities(userId, 5);
        
        return UserDashboardDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .fullName(user.getFullName())
                .phoneNumber(user.getPhoneNumber())
                .profileImageUrl(user.getProfileImageUrl())
                .isActive(user.getIsActive())
                .isVerified(user.getIsVerified())
                .lastLogin(user.getLastLogin())
                .roles(user.getRoles().stream().map(Role::getName).collect(Collectors.toSet()))
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .primaryRole(getPrimaryRole(user))
                .status(getUserStatus(user))
                .loginCount(profileStats.getTotalLogins())
                .activityScore(calculateActivityScore(user))
                .recentActivities(recentActivities)
                .profileStats(profileStats)
                .build();
    }
    
    public List<UserActivityDto> getUserActivities(Long userId, int limit) {
        // For now, return mock data - this would typically come from an activity log table
        return List.of(
            UserActivityDto.builder()
                .id(1L)
                .type("LOGIN")
                .description("User logged in")
                .timestamp(LocalDateTime.now().minusHours(2))
                .status("SUCCESS")
                .details("Login from web browser")
                .entityType("USER")
                .entityId(userId)
                .build(),
            UserActivityDto.builder()
                .id(2L)
                .type("PROFILE_UPDATE")
                .description("Profile information updated")
                .timestamp(LocalDateTime.now().minusDays(1))
                .status("SUCCESS")
                .details("Updated phone number")
                .entityType("USER")
                .entityId(userId)
                .build()
        );
    }
    
    public UserProfileStatsDto getUserProfileStats(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        int completeness = calculateProfileCompleteness(user);
        
        return UserProfileStatsDto.builder()
                .profileCompleteness(completeness)
                .totalLogins(150L) // This would come from activity logs
                .sessionsThisMonth(24L)
                .averageSessionDuration(45L) // minutes
                .hasProfilePicture(user.getProfileImageUrl() != null)
                .isEmailVerified(user.getIsVerified())
                .isPhoneVerified(user.getPhoneNumber() != null)
                .lastActiveIpAddress("192.168.1.1") // This would be tracked separately
                .preferredLanguage("en")
                .timeZone("UTC")
                .build();
    }
    
    public void logUserActivity(Long userId, UserActivityDto activityDto) {
        // This would typically save to an activity log table
        // For now, we'll just validate the user exists
        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        // In a real implementation, you would save the activity to a database
        // Example: activityRepository.save(convertToActivityEntity(activityDto, userId));
    }
    
    public Map<String, Object> getDashboardOverview() {
        Map<String, Object> stats = getUserStats();
        
        // Add additional dashboard metrics
        stats.put("newUsersThisWeek", 25L);
        stats.put("activeUsersToday", 150L);
        stats.put("averageSessionDuration", 35.5);
        stats.put("userGrowthRate", 12.3);
        stats.put("topUserRoles", Map.of(
            "STUDENT", 65,
            "TEACHER", 25,
            "ADMIN", 8,
            "SUPER_ADMIN", 2
        ));
        
        return stats;
    }
    
    private String getPrimaryRole(User user) {
        // Return the role with highest priority
        if (user.hasRole("SUPER_ADMIN")) return "SUPER_ADMIN";
        if (user.hasRole("ADMIN")) return "ADMIN";
        if (user.hasRole("TEACHER")) return "TEACHER";
        if (user.hasRole("STUDENT")) return "STUDENT";
        return "USER";
    }
    
    private String getUserStatus(User user) {
        if (!user.getIsActive()) return "INACTIVE";
        if (!user.getIsVerified()) return "UNVERIFIED";
        
        // Check last login to determine if user is active
        if (user.getLastLogin() != null) {
            LocalDateTime weekAgo = LocalDateTime.now().minusDays(7);
            if (user.getLastLogin().isAfter(weekAgo)) {
                return "ACTIVE";
            }
        }
        return "DORMANT";
    }
    
    private Double calculateActivityScore(User user) {
        double score = 0.0;
        
        // Base score for verified users
        if (user.getIsVerified()) score += 20.0;
        
        // Score for having profile picture
        if (user.getProfileImageUrl() != null) score += 10.0;
        
        // Score for recent login
        if (user.getLastLogin() != null) {
            long daysSinceLogin = java.time.Duration.between(user.getLastLogin(), LocalDateTime.now()).toDays();
            if (daysSinceLogin < 7) score += 30.0;
            else if (daysSinceLogin < 30) score += 15.0;
        }
        
        // Score for profile completeness
        score += calculateProfileCompleteness(user) * 0.4;
        
        return Math.min(score, 100.0);
    }
    
    private Integer calculateProfileCompleteness(User user) {
        int completeness = 0;
        int totalFields = 8;
        
        if (user.getFirstName() != null && !user.getFirstName().isEmpty()) completeness++;
        if (user.getLastName() != null && !user.getLastName().isEmpty()) completeness++;
        if (user.getEmail() != null && !user.getEmail().isEmpty()) completeness++;
        if (user.getPhoneNumber() != null && !user.getPhoneNumber().isEmpty()) completeness++;
        if (user.getProfileImageUrl() != null && !user.getProfileImageUrl().isEmpty()) completeness++;
        if (user.getIsVerified()) completeness++;
        if (user.getLastLogin() != null) completeness++;
        if (!user.getRoles().isEmpty()) completeness++;
        
        return (int) ((double) completeness / totalFields * 100);
    }

    private UserDto convertToDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .profileImageUrl(user.getProfileImageUrl())
                .isActive(user.getIsActive())
                .isVerified(user.getIsVerified())
                .lastLogin(user.getLastLogin())
                .roles(user.getRoles().stream().map(Role::getName).collect(Collectors.toSet()))
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .fullName(user.getFullName())
                .status(getUserStatus(user))
                .primaryRole(getPrimaryRole(user))
                .activityScore(calculateActivityScore(user))
                .build();
    }
}