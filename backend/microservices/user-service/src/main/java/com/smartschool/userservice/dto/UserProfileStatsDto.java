package com.smartschool.userservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileStatsDto {
    
    private Integer profileCompleteness;
    private Long totalLogins;
    private Long sessionsThisMonth;
    private Long averageSessionDuration;
    private Boolean hasProfilePicture;
    private Boolean isEmailVerified;
    private Boolean isPhoneVerified;
    private String lastActiveIpAddress;
    private String preferredLanguage;
    private String timeZone;
}